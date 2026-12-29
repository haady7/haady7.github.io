import {initial,apply} from './ledger'

const encode = (s:string)=>new TextEncoder().encode(s)
const hex = (bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
const hash = async (value:string)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encode(value))))
const send = (data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const error = (message:string,status=400)=>send({message},status)
const conflict = ()=>error('Another user saved changes. Close the form, sync and retry.',409)
const invalid = ()=>error('Invalid or revoked code.',401)
const lists=['products','people','lots','docs']
async function read(db:any){
 const b:any=initial()
 let rev=-1
 const {results}=await db.prepare('SELECT kind,body FROM records ORDER BY id DESC').all()
 for(const row of results){
  const value=JSON.parse(row.body)
  if(row.kind==='meta'){rev=value.rev;b.seq=value.seq;b.company=value.company}
  else if(lists.includes(row.kind))b[row.kind].push(value)
 }
 if(rev<0)throw Error('No inventory')
 return {b,rev}
}
async function handle(req:Request,env:any){
 const url=new URL(req.url)
 if(url.pathname!='/api/team')return error('Unknown route',404)
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return error('Use JSON POST',405)
 const origin=req.headers.get('origin')
 if(origin&&origin!==url.origin)return error('Origin rejected',403)
 const db=env.DB
 if(!db||!env.OWNER_KEY||!/^[-_a-zA-Z0-9]{24,128}$/.test(env.OWNER_KEY))return error('Configure DB and a random 24–128 character alphanumeric OWNER_KEY in Cloudflare.',503)
 const code=(req.headers.get('Authorization')||'').replace(/^Bearer /,'')
 if(!/^[-_a-zA-Z0-9]{24,128}$/.test(code))return invalid()
 const [fp,owner]=await Promise.all([hash(code),hash(env.OWNER_KEY)])
 const user=crypto.subtle.timingSafeEqual(encode(fp),encode(owner))?
  {id:'owner',label:'Owner',scope:'owner'}:
  await db.prepare('SELECT id,label,scope FROM staff WHERE active=1 AND fingerprint=?').bind(fp).first()
 if(!user)return invalid()
 if(+String(req.headers.get('Content-Length'))>65536)return error('Request too large',413)
 const raw=await req.text()
 if(raw.length>65536)return error('Request too large',413)
 const {op,payload:p={}}=JSON.parse(raw)||{}
 if(['members','add','remove'].includes(op)){
  if(user.scope!=='owner')return error('Owner access required.',403)
  let issued=null
  if(op==='add'){
   if(typeof p.label!=='string'||!p.label.trim()||p.label.length>60||!['editor','viewer'].includes(p.scope))return error('Check name and role.')
   issued=hex(crypto.getRandomValues(new Uint8Array(32)))
   await db.prepare('INSERT INTO staff(id,label,scope,fingerprint) VALUES(?,?,?,?)').bind(crypto.randomUUID(),p.label.trim(),p.scope,await hash(issued)).run()
  }
  if(op==='remove')await db.prepare('UPDATE staff SET active=0 WHERE id=?').bind(p.id).run()
  const {results:members}=await db.prepare('SELECT id,label,scope FROM staff WHERE active=1 ORDER BY label').all()
  return send({members,issued})
 }
 if(!['load','save'].includes(op))return error('Unknown action.')
 const {b,rev}=await read(db)
 if(op==='load')return send({...user,b,rev})
 const action=p.action
 if(user.scope==='viewer'||(action?.type==='Settings'&&user.scope!=='owner'))return error('Insufficient access.',403)
 if(rev!==p.rev)return conflict()
 if(!['Product','Customer','Invoice','Quote','Purchase','Expense','Payment','Settings'].includes(action?.type))return error('Unknown action.')
 if(action.items&&(!Array.isArray(action.items)||action.items.length>35))return error('Use up to 35 items per document.')
 if(action.id!=null&&!Number.isSafeInteger(action.id))return error('Invalid record.')
 const previous=new Map()
 for(const kind of lists)for(const obj of b[kind])previous.set(kind+obj.id,JSON.stringify(obj))
 try{apply(b,action)}catch(e:any){return error(e instanceof TypeError?'Invalid data. Check the selected records.':e.message)}
 // The trigger and every changed record commit or roll back together.
 const batch=[db.prepare('INSERT INTO changes(rev,actor,action) VALUES(?,?,?)').bind(rev+1,user.id,action.type)]
 function write(kind:string,id:number,body:string){
  batch.push(db.prepare('INSERT OR REPLACE INTO records(kind,id,body) VALUES(?,?,?)').bind(kind,id,body))
 }
 write('meta',0,JSON.stringify({rev:rev+1,company:b.company,seq:b.seq}))
 for(const kind of lists)for(const obj of b[kind]){
  const body=JSON.stringify(obj)
  if(previous.get(kind+obj.id)!==body)write(kind,obj.id,body)
 }
 await db.batch(batch)
 return send({...user,b,rev:rev+1})
}
export default {async fetch(req:Request,env:any){
 try{return await handle(req,env)}catch(e:any){
  if(e.message.includes('REVISION_CONFLICT')||e.message.includes('UNIQUE constraint failed: changes'))return conflict()
  if(e.message.includes('ACCESS_REVOKED'))return invalid()
  if(e instanceof SyntaxError)return error('Invalid JSON')
  return error('Database unavailable. Sync before retrying. Check D1 migrations and usage limits.',503)
 }
}}
