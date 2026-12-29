// @ts-nocheck
export const day=(offset=0)=>new Date(Date.now()+19800000+offset*86400000).toISOString().slice(0,10)
export const round=n=>Math.round(n*100)/100
export const open=l=>round(l.qty-l.used)
export const balance=r=>round(r.total-r.paid)
export const channels=['Direct','Wholesale','Indirect']
export const stock=(b,p)=>round(b.lots.filter(l=>l.pid===p.id).reduce((a,l)=>a+open(l),0))
export function calc(items){let subtotal=0,tax=0,cost=0
for(let i of items){let base=round(i.qty*i.rate*(1-i.discount/100));subtotal+=base;tax+=round(base*i.gst/100);cost+=i.qty*i.cost}
return {subtotal:round(subtotal),tax:round(tax),cost:round(cost),total:round(subtotal+tax)}}
function check(v,msg='Check all required fields.'){if(!v)throw Error(msg)}
function num(v,min=0,max=1e9){check(v!==''&&Number.isFinite(+v)&&+v>=min&&+v<=max&&round(+v)===+v,'Check amounts and quantities. Use up to two decimal places.');return +v}
const str=v=>String(v??'').trim().slice(0,200)
export function apply(b,a){
const id=++b.seq,t=a.type,name=str(a.name),date=str(a.date)||day(),notes=str(a.notes),channel=channels.includes(a.channel)?a.channel:channels[0]
check(/^\d{4}-\d{2}-\d{2}$/.test(date))
if(t==='Settings'){check(name);b.company={name,address:str(a.address),phone:str(a.phone),gstin:str(a.gstin)};return}
if(['Product','Customer'].includes(t)){
let arr=t==='Product'?b.products:b.people
check(name&&!arr.some(x=>x.id!==a.id&&x.name.toLowerCase()===name.toLowerCase()),'Enter a unique name.')
let o=a.id?arr.find(x=>x.id===a.id):{id,date}
if(t==='Product'){check(str(a.unit));Object.assign(o,{name,unit:o.unit||str(a.unit),rate:num(a.rate),min:num(a.min),gst:num(a.gst,0,100),hsn:str(a.hsn)})}
else Object.assign(o,{name,phone:str(a.phone),address:str(a.address),gstin:str(a.gstin)})
if(!a.id&&t==='Product'&&num(a.opening??0)>0){
let lot='OPEN-'+id;while(b.lots.some(l=>l.lot===lot))lot+='A'
b.lots.unshift({id,lot,date,name:'Opening stock',pid:id,qty:num(a.opening,.01),used:0,cost:num(a.openingCost),expiry:''})}
if(!a.id)arr.unshift(o);return}
let prev=b.docs.find(d=>d.id===a.id)
if(t==='Payment'){check(prev&&['Purchase','Invoice'].includes(prev.type));let amount=num(a.amount,.01,balance(prev));prev.paid=round(prev.paid+amount);prev.payments.unshift({amount,date,method:str(a.method)});return}
let r={id,type:t,date,notes,channel,no:t.slice(0,3).toUpperCase()+'-'+String(id).padStart(4,'0'),name,payments:[],company:b.company,paid:0}
if(t==='Expense'){check(name);r.total=r.paid=num(a.amount,.01);r.method=str(a.method)}
else if(t==='Purchase'){
let p=b.products.find(p=>p.id===+a.pid);check(p&&name)
let lot=str(a.lot)||'LOT-'+id;check(!b.lots.some(l=>l.lot===lot),'Lot number already exists.')
let l={id,lot,date,name,pid:p.id,qty:num(a.qty,.01),used:0,cost:num(a.cost),expiry:str(a.expiry)}
check(!l.expiry||l.expiry>=date,'Expiry must be on or after purchase.')
b.lots.unshift(l);r.items=[{...l,name:p.name,unit:p.unit,rate:l.cost,discount:0,gst:num(a.gst,0,100),hsn:p.hsn}]
Object.assign(r,calc(r.items))
}else{
check(['Invoice','Quote'].includes(t)&&a.items.length>0)
let person=b.people.find(x=>x.id===+a.customer);check(person,'Choose a customer.')
Object.assign(r,{customer:person.id,name:person.name,person,due:str(a.due)})
check(!r.due||r.due>=date,'Due date precedes issue date.')
if(a.quote){let q=b.docs.find(x=>x.id===a.quote&&x.type==='Quote');check(q&&!q.converted&&t==='Invoice');q.converted=r.no}
r.items=a.items.map(i=>{let p=b.products.find(x=>x.id===+i.pid);check(p,'Choose a product.')
let qty=num(i.qty,.01),l=b.lots.find(x=>x.id===+i.lid&&x.pid===p.id)
if(t==='Invoice'){check(l&&open(l)>=qty,'Insufficient stock in the selected lot.');check(date>=l.date&&(!l.expiry||l.expiry>=date),'Check the lot purchase and expiry dates.');l.used=round(l.used+qty)}
return {pid:p.id,name:p.name,hsn:p.hsn,unit:p.unit,qty,rate:num(i.rate),discount:num(i.discount,0,100),gst:num(i.gst,0,100),cost:l?.cost||0,lot:l?.lot||'',lid:l?.id}})
Object.assign(r,calc(r.items))}
if(['Purchase','Invoice'].includes(t)){r.paid=a.full?r.total:num(a.paid??0,0,r.total);if(r.paid)r.payments.push({amount:r.paid,date,method:str(a.method)||'Cash'})}
b.docs.unshift(r)
}
export function initial(){return {company:{name:'My business'},seq:0,products:[],people:[],lots:[],docs:[]}}
