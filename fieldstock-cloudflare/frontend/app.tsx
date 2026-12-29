// @ts-nocheck
'use client'
import {useState as state,useEffect} from 'react'
import {Cloud,RefreshCw,Store,RotateCcw,ClipboardList,Archive,PlusCircle,Sprout,LayoutDashboard,ReceiptText,FileText,Users,History,Package,Boxes,Layers,ShoppingCart,Hash,Wallet,CreditCard,Settings,Plus,Search,X,Menu,IndianRupee,Clock3,TrendingUp,CalendarDays,Trash2,Printer,Download,TriangleAlert,ChevronDown,Bell,Check,PenLine} from 'lucide-react'
import {initial,day,round,apply,stock,open,balance,calc,channels} from '../ledger'
const menu=[['Sales'],['Dashboard',LayoutDashboard],['Invoices',ReceiptText,'Invoice'],['Quotes',FileText,'Quote'],['Customers',Users,'Customer'],['History',History],['Stock & buying'],['Products',Package,'Product'],['Stocks',Boxes,'Purchase'],['Lot management',Layers,'Purchase'],['Purchases',ShoppingCart,'Purchase'],['HSN Master',Hash,'Product'],['Money'],['Receivables',Wallet,'Invoice'],['Expenses',CreditCard,'Expense'],['Workspace'],['Settings',Settings]]
const money=n=>'₹'+round(n).toLocaleString('en-IN'),sum=(arr,f)=>round(arr.reduce((v,x)=>v+f(x),0)),fmt=d=>d?new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—'
const blank={qty:1,rate:0,gst:0,discount:0,cost:0}
function download(data,file){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function Chart({docs,dates}){
let [hover,H]=state(-1)
let data=dates.map(d=>{let inv=docs.filter(r=>r.date===d&&r.type==='Invoice');return [sum(inv,r=>r.total),sum(inv,r=>r.subtotal-r.cost)-sum(docs.filter(r=>r.type==='Expense'&&r.date===d),r=>r.total)]})
let max=Math.max(...data.flat(),100),min=Math.min(...data.flat(),0),step=Math.ceil((max-min)/400)*100,top=min+step*4
let x=i=>i*600/(dates.length-1),y=v=>180-(v-min)*180/(top-min)
return <div className="chart" onMouseLeave={()=>H(-1)} onMouseMove={e=>{let r=e.currentTarget.getBoundingClientRect();H(Math.max(0,Math.min(dates.length-1,Math.round((e.clientX-r.left)/r.width*(dates.length-1)))))}}>
{[0,1,2,3,4].map(i=><span key={i} style={{top:i*25+'%'}}>{(top-step*i).toLocaleString('en-IN',{notation:'compact',maximumFractionDigits:1})}</span>)}
<svg width="100%" height="100%" viewBox="0 0 600 180" preserveAspectRatio="none">
<defs><linearGradient id="fill" x2="0" y2="1"><stop stopColor="#84c680" stopOpacity=".36"/><stop offset="1" stopColor="#84c680" stopOpacity=".02"/></linearGradient></defs>
{[0,1,2,3,4].map(i=><path key={i} stroke="#e4ebe3" strokeDasharray="5 4" d={'M0 '+45*i+'h600'}/>)}
{['#238447','#eda62a'].map((color,j)=>{let path='M'+data.map((v,i)=>x(i)+' '+y(v[j])).join(' L');return <g key={color}>{!j&&<path d={path+' V180 H0Z'} fill="url(#fill)"/>}<path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"/>{data.map((v,i)=><circle key={i} cx={x(i)} cy={y(v[j])} r={dates.length<10||hover===i?4:0} fill="white" stroke={color} strokeWidth="2.5"/>)}</g>})}</svg>
{dates.map((d,i)=>(dates.length<10||i%5===0||i===dates.length-1)&&<small key={d} style={{left:x(i)/6+'%'}}>{fmt(d).slice(0,-5)}</small>)}
{data[hover]&&<aside style={{left:Math.min(65,x(hover)/6)+'%'}}>{fmt(dates[hover])}<br/>Sales {money(data[hover][0])}<br/>Profit {money(data[hover][1])}</aside>}</div>}
async function rpc(connection,op,payload={}){
 let response
 try{response=await fetch('/api/team',{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+connection},body:JSON.stringify({op,payload})})}
 catch{throw Error('Request not confirmed. Sync to check for changes before trying again.')}
 const data=await response.json().catch(()=>null)
 if(!response.ok||!data)throw Error(data?.message||'Service unavailable. Sync and try again.')
 return data
}
export default function Page(){
let [real,R]=state(null),[demo,D]=state(null),[test,T]=state(true),[page,P]=state('Dashboard'),[q,Q]=state(''),[filter,F]=state('All'),[modal,M]=state({type:'Team'}),[busy,B]=state(false),[err,E]=state(''),[nav,N]=state(false),[period,L]=state(7),[channel,C]=state('All sales'),[search,S]=state(''),[loadError,A]=state(false)
const keyName='fieldstock.demo.v2'
let [notice,notify]=state(''),[volatile,V]=state(false)
useEffect(()=>{try{D(JSON.parse(sessionStorage.getItem(keyName))||initial())}catch{D(initial());V(true)}},[])
useEffect(()=>{if(!notice)return;let timer=setTimeout(()=>notify(''),2500);return ()=>clearTimeout(timer)},[notice])
useEffect(()=>{document.body.style.overflow=modal||nav?'hidden':'';return ()=>{document.body.style.overflow=''}},[!!modal,nav])
function commit(next){D(next);try{sessionStorage.setItem(keyName,JSON.stringify(next));V(false)}catch{V(true);try{sessionStorage.removeItem(keyName)}catch{}}}
useEffect(()=>{function key(e){if(e.key==='Escape'&&!busy){M(null);N(false);S('')}}window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)},[busy])
const [connection,setConnection]=state(null)
function leave(){setConnection(null);T(true);R(null);go('Dashboard');M({type:'Team'});notify('Signed out')}
async function syncBook(){
 if(busy||!connection)return
 B(true);E('')
 try{let data=await rpc(connection,'load');R(data);notify('Inventory synced')}
 catch(e){if(e.message.includes('revoked'))leave();else if(modal)E(e.message);else notify('Sync failed. Open Team to retry.')}
 finally{B(false)}
}
async function members(op,payload={}){
 B(true);E('')
 try{const data=await rpc(connection,op,payload);change({members:data.members,issued:data.issued||null,remove:null,label:'',scope:'viewer'})}
 catch(e){E(e.message)}finally{B(false)}
}
let b=test?demo:real?.b
if(!b)return <center>Loading inventory…</center>
let {products,people,lots,docs,company}=b
function go(p,f='All'){P(p);Q('');F(f);N(false);S('');M(null);window.scrollTo(0,0)}
function show(a){if(busy)return
if(!test&&a.type!=='Team'&&!a.view&&!a.lotView){
 if(real.scope==='viewer'&&!(a.id&&['Product','Customer'].includes(a.type))){notify('Read-only access');return}
 if(a.type==='Settings'&&real.scope!=='owner'){notify('Only the owner can change business details');return}
}
E('');S('');N(false);M(a)}
function add(type,extra={}){show({type,date:day(),unit:'piece',opening:0,openingCost:0,rate:0,min:5,qty:1,gst:0,paid:0,method:'Cash',channel:channels[0],items:[blank],...extra})}
function change(x){M({...modal,...x})}
async function save(e){e.preventDefault();if(busy)return;E('');B(true)
try{
if(modal.type==='Team'){
 if(test){let c=(modal.code||'').trim()
 const data=await rpc(c,'load');if(!data.b?.products||!data.b?.docs)throw Error('Invalid inventory')
 setConnection(c);R(data);T(false);go('Dashboard');L(7);C('All sales');notify('Shared inventory opened')}
 else if(real.scope==='owner')await members('add',{scope:modal.scope,label:modal.label})
 return
}
if(!test&&real.scope==='viewer')throw Error('Read-only access')
let next=structuredClone(b);if(modal.type==='Reset'){commit(initial());go('Dashboard');C('All sales');L(7);notify('Demo cleared');return}
apply(next,modal)
if(test)commit(next);else{const saved=await rpc(connection,'save',{action:modal,rev:real.rev});R(saved);next=saved.b}
notify(modal.type==='Settings'?'Business details saved':modal.type+' saved')
if(modal.resume){add(modal.resume);return}
if(['Invoice','Quote','Purchase','Expense'].includes(modal.type))show({view:next.docs[0]});else M(null)
}catch(e){if(!test&&e.message.includes('revoked'))leave();else E(e.message)}finally{B(false)}}
let low=products.filter(p=>stock(b,p)<=p.min),inv=docs.filter(d=>d.type==='Invoice'),unpaid=inv.filter(d=>balance(d)>0),dates=Array.from({length:period},(_,i)=>day(i-period+1)),range=docs.filter(r=>dates.includes(r.date)&&(channel==='All sales'||r.channel===channel)),sales=range.filter(d=>d.type==='Invoice'),expenses=sum(range.filter(d=>d.type==='Expense'),r=>r.total),gross=sum(sales,d=>d.subtotal-d.cost),pending=sum(sales,balance)
let action=menu.find(m=>m[0]===page)?.[2],a=modal||{},type=a.type,v=a.view
let matches=(obj,key)=>Object.values(obj).some(t=>typeof t!=='object'&&String(t).toLowerCase().includes(key.toLowerCase()))
let results=[...products,...people,...docs].filter(o=>matches(o,search)).slice(0,8)
function view(o){show(o.no?{view:o}:{...o,type:o.unit?'Product':'Customer'})}
function table(head,rows,click){return <div className="scroll"><table><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i} tabIndex={click?0:undefined} onKeyDown={e=>e.key==='Enter'&&click?.(i)} onClick={()=>click?.(i)}>{row.map((c,j)=><td data-label={head[j]} key={j}>{c}</td>)}</tr>)}</tbody></table>{!rows.length&&<center>{q||filter!=='All'?'No matching records':page==='Dashboard'?'Your first invoice will appear here.':'No records yet'}</center>}</div>}
function documents(list){return table(['Number','Party / category','Date','Status','Amount','Balance'],list.map(d=>[d.no,d.name,fmt(d.date),<em className={balance(d)&&d.type!=='Quote'?'warn':''}>{d.type==='Quote'?d.converted?'Converted':'Quote':!balance(d)?'Paid':d.paid?'Partial':'Pending'}</em>,money(d.total),d.type==='Quote'?'—':money(balance(d))]),i=>view(list[i]))}
let prod=['Products','Stocks','HSN Master'].includes(page),customers=page==='Customers',lot=page==='Lot management'
let list=(prod?products:customers?people:lot?lots:page==='Receivables'?unpaid:docs.filter(d=>page==='History'||page===d.type+'s')).filter(o=>matches(o,q)||lot&&matches(products.find(p=>p.id===o.pid),q)).filter(o=>filter==='All'||(prod?filter==='Low stock'?low.includes(o):!stock(b,o):lot?filter==='Available'?open(o)>0:!open(o):filter==='Paid'?!balance(o):balance(o)>0))
function field(label,k,kind='text',opts=null,optional=false,obj=a,update=change){let input={required:!optional,value:obj[k]??'',onChange:e=>update({[k]:e.target.value})};return <label>{label}{opts?<select {...input}><option value="">Select…</option>{opts.map(o=><option key={o.id??o} value={o.id??o}>{o.name??o}</option>)}</select>:<input {...input} type={kind} min={kind==='number'?0:undefined} step={kind==='number'?'.01':undefined} maxLength={200}/>}</label>}
let num=(label,k)=>field(label,k,'number'),opt=(label,k)=>field(label,k,'text',null,true),sel=(label,k,opts)=>field(label,k,'text',opts),sale=['Invoice','Quote'].includes(type),buy=type==='Purchase',pay=type==='Payment'
const usable=(l,date=day())=>open(l)>0&&l.date<=date&&(!l.expiry||l.expiry>=date)
const needs=(sale||buy)&&!products.length?'Product':type==='Invoice'&&!lots.some(l=>usable(l))?'Purchase':sale&&!people.length?'Customer':null
const steps=[
[Store,'Set up your business','Name and invoice details',company.phone!==undefined,()=>show({type:'Settings',...company})],
[Package,'Add your first product','Price, unit and opening stock',products.length>0,()=>add('Product')],
[Boxes,'Stock your inventory','Record items received from a supplier',lots.length>0,()=>add('Purchase')],
[Users,'Add a customer','Create a billing contact',people.length>0,()=>add('Customer')],
[ReceiptText,'Create your first invoice','Choose a customer and items',inv.length>0,()=>add('Invoice')]]
const done=steps.filter(t=>t[3]).length
let totals=sale?calc(a.items):buy?calc([{...blank,rate:a.cost||0,qty:a.qty,gst:a.gst}]):null
return <>
{nav&&<div className="shade" onClick={()=>N(false)}/>}
<nav className={nav?'active':''}>
<h2><i><Sprout size={26}/></i>FieldStock</h2>
{menu.map(([m,I])=>I?<button key={m} className={page===m?'chosen':''} onClick={()=>m==='Settings'?show({type:m,...company}):go(m)}><I/>{m}{m==='Stocks'&&low.length>0&&<b>{low.length}</b>}</button>:<small key={m}>{m}</small>)}
<footer><i>FS</i><div>{test?'Demo account':real.label}<small>{test?'Local demo':real.scope}</small></div></footer></nav>
<header><button aria-label="Open navigation" className="mobile" onClick={()=>N(true)}><Menu/></button><div className="search"><Search/><input aria-label="Search records" placeholder="Search" value={search} onChange={e=>S(e.target.value)}/>{search&&<section><button onClick={()=>S('')}><X/>Close search</button>{results.map(r=><button key={r.id} onClick={()=>view(r)}>{r.no||r.unit||'Customer'} · {r.name}</button>)}{!results.length&&<p>No matches</p>}</section>}</div>
<button className="bell" title="Low stock" onClick={()=>go('Stocks','Low stock')}><Bell/>{low.length>0&&<u/>}</button><button className="quote" onClick={()=>add('Quote')}><FileText/>New quote</button><button className="gold" onClick={()=>add('Invoice')}><Plus/>New invoice</button></header>
<main><div className="line workspace"><button className="business" onClick={()=>show({type:'Settings',...company})}><Store/>{company.name}<PenLine size={14}/></button><div className="session">
{test?<><small>{volatile?'Temporary demo':'Demo · This tab'}</small><button disabled={!b.seq} aria-label="Reset demo" onClick={()=>show({type:'Reset'})}><RotateCcw/><span>Reset</span></button></>:<button title="Refresh shared records" disabled={busy} onClick={()=>syncBook()}><RefreshCw/>Sync</button>}
<button className="teamBtn" disabled={busy} onClick={()=>show({type:'Team',scope:'viewer'})}><Cloud/>{test?'Team login':'Team · '+real.scope}</button></div></div>
{page==='Dashboard'?<>
<div className="hero"><div className="line"><h1>Business overview</h1><label className="period"><CalendarDays/><select value={period} onChange={e=>L(+e.target.value)}>{[7,14,30].map(n=><option key={n} value={n}>Last {n} days</option>)}</select></label></div>
<p>{fmt(day(1-period)).slice(0,-5)} – {fmt(day())}</p>
<div className="tabs">{['All sales',...channels].map(c=><button className={channel===c?'chosen':''} key={c} onClick={()=>C(c)}>{c}</button>)}</div></div>
<div className="metrics">{[[IndianRupee,'Revenue collected',sum(sales,d=>d.paid),'Invoices'],[Wallet,'Expenses',expenses,'Expenses'],[Clock3,'Pending amount',pending,'Receivables'],[TrendingUp,'Net profit',round(gross-expenses),'History']].map(([Icon,title,value,dest],j)=><button key={title} onClick={()=>go(dest)}><span><i className={'c'+j}><Icon/></i>{title}</span><h2>{money(value)}</h2></button>)}</div>
<div className="dash">
{!inv.length&& !docs.some(d=>d.type==='Expense')?<><section className="panel setup">
<div className="line"><h3>Getting started</h3><small>{done} of 5 complete</small></div>
<div className="progress">{steps.map((t,i)=><b key={i} className={t[3]?'complete':''}/>)}</div>
{steps.map(([Icon,title,desc,complete,fn],idx)=><button key={title} className="task" disabled={complete} onClick={fn}><i>{complete?<Check/>:<Icon/>}</i><div>{title}<small>{desc}</small></div><span>{complete?'Done':idx===0?'Set up':idx===4?'Create':'Add'}</span></button>)}</section>
<section className="panel snapshot"><div className="line"><h3>Inventory</h3><button onClick={()=>go('Stocks')}>View stock</button></div>
<div className="value"><small>Stock value at cost</small><h2>{money(sum(lots,l=>open(l)*l.cost))}</h2><Boxes size={54}/></div>
{[[Package,'Products',products.length,'Products'],[Layers,'Active lots',lots.filter(l=>usable(l)).length,'Lot management'],[TriangleAlert,'Low stock',low.length,'Stocks'],[Users,'Customers',people.length,'Customers']].map(([Icon,title,count,dest])=><button className="stat" key={title} onClick={()=>go(dest,dest==='Stocks'?'Low stock':'All')}><Icon/>{title}<b>{count}</b></button>)}
<button className="outline" onClick={()=>add('Purchase')}><ShoppingCart/>Record purchase</button></section></>:<><section className="panel"><div className="line"><h3>Sales & profit</h3><div className="legend"><b/>Sales<b/>Net profit</div></div>{range.some(d=>["Invoice","Expense"].includes(d.type))?<Chart dates={dates} docs={range}/>:<center><TrendingUp size={32}/><h3>No activity yet</h3><p>Sales and expenses for the selected period will appear here.</p>{!b.seq&&<button className="outline" onClick={()=>show({type:"Settings",...company})}>Set up your business</button>}</center>}</section>
<section className="panel"><div className="line"><h3>Low stock</h3><button onClick={()=>go('Stocks','Low stock')}>View all</button></div>
{low.slice(0,4).map((p,j)=><button key={p.id} className="item" onClick={()=>add('Purchase',{pid:p.id,gst:p.gst})}><i className={'c'+[2,0,1,3][j]}><Package/></i><div>{p.name}<small>Min. {p.min} {p.unit}</small></div><em className="warn">{stock(b,p)} {p.unit}</em></button>)}{!low.length&&<center>{products.length?'Stock is above all minimum levels.':'Add products to track stock.'}</center>}<button className="outline" onClick={()=>products.length?add('Purchase'):add('Product')}><Plus/>{products.length?'Record purchase':'Add product'}</button></section>
</>}</div>
<section><div className="line padded"><h3>Recent invoices</h3><button onClick={()=>go('Invoices')}>View all</button></div>{documents(sales.slice(0,5))}</section>
</>:<>
<div className="line heading"><h1>{page}</h1>{action&&<button className="gold" onClick={()=>add(action)}><Plus/>New {action.toLowerCase()}</button>}</div>
<section><div className="line padded"><input placeholder={'Search '+page.toLowerCase()} value={q} onChange={e=>Q(e.target.value)}/>
{(prod||lot||['Invoices','Purchases'].includes(page))&&<select value={filter} onChange={e=>F(e.target.value)}>{['All',...(prod?['Low stock','Out of stock']:lot?['Available','Depleted']:['Paid','Outstanding'])].map(s=><option key={s}>{s}</option>)}</select>}
<button onClick={()=>{let csv=Array.from(document.querySelectorAll('main tr')).map(r=>Array.from(r.cells).map(c=>'"'+c.innerText.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n');download('\uFEFF'+csv,page+'.csv')}}><Download/>CSV</button></div>
<div className="summary">{list.length} records {prod?' · Stock at cost '+money(sum(lots.filter(l=>list.some(p=>p.id===l.pid)),l=>open(l)*l.cost)):lot||customers||page==='History'?'':' · Total '+money(sum(list,d=>d.total))+(page==='Quotes'?'':' · Outstanding '+money(sum(list,balance)))}</div>
{prod?table(['Product','HSN','GST','Sale rate','Minimum','Available','Status'],list.map(p=>[p.name,p.hsn||'—',p.gst+'%',money(p.rate),p.min,p.unit&&stock(b,p)+' '+p.unit,<em className={low.includes(p)?'warn':''}>{!stock(b,p)?'Out of stock':low.includes(p)?'Low stock':'In stock'}</em>]),i=>view(list[i])):customers?table(['Customer','Phone','Address','Invoices','Due'],list.map(p=>[p.name,p.phone,p.address,inv.filter(d=>d.customer===p.id).length,money(sum(unpaid.filter(d=>d.customer===p.id),balance))]),i=>view(list[i])):lot?table(['Lot','Product','Supplier','Received','Remaining','Unit cost','Expiry'],list.map(l=>[l.lot,products.find(p=>p.id===l.pid).name,l.name,l.qty,open(l),money(l.cost),fmt(l.expiry)]),i=>show({lotView:list[i]})):documents(list)}</section></>}
</main>
<div className="bottom">{[['Dashboard',LayoutDashboard,'Home'],['Stocks',Boxes,'Stock'],['Create',Plus,'New'],['Invoices',ReceiptText,'Invoices'],['Customers',Users,'Customers']].map(([p,I,n])=><button key={p} className={p===page?'chosen':''} onClick={()=>p==='Create'?show({type:'Create'}):go(p)}><I/>{n}</button>)}</div>
{notice&&<div className="toast" role="status"><Check/>{notice}</div>}
{modal&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&!busy&&type!=="Team"&&M(null)}><form key={type||v?.no||"details"} role="dialog" aria-modal="true" className={sale||v?'wide':''} onSubmit={save}>
<div className="line"><h2>{v?v.type+' '+v.no:a.lotView?'Lot '+a.lotView.lot:type==='Team'?(test?'Team login':'Shared inventory'):type==='Reset'?'Reset this demo?':type==='Create'?'Quick actions':type==='Settings'?'Business settings':(pay?'Record ':a.id?'Edit ':'New ')+type.toLowerCase()}</h2><button type="button" aria-label="Close" disabled={busy} onClick={()=>M(null)}><X/></button></div>
<p className="demo">{test&&volatile?'Changes will be lost on refresh.':a.resume?'Continue to your '+a.resume.toLowerCase()+' after saving.':''}</p>
{v?<><h3>{v.company.name}</h3><p>{v.company.address} {v.company.phone} {v.company.gstin}</p><hr/>
<div className="line"><h3>{v.name}</h3>{fmt(v.date)}</div><p>{v.person?.address} {v.person?.phone} {v.person?.gstin}</p>
<p>{v.channel} {v.due&&' · Due '+fmt(v.due)}</p>
{v.items&&table(['Product','Lot','HSN','Qty','Rate','Disc.','GST','Total'],v.items.map(i=>[i.name,i.lot,i.hsn,i.qty+' '+i.unit,money(i.rate),i.discount+'%',i.gst+'%',money(calc([i]).total)]))}
<p>{v.notes}</p>
{v.items&&<p>Subtotal {money(v.subtotal)} · GST {money(v.tax)}</p>}
<h3>Total {money(v.total)}</h3>
{v.type!=='Quote'&&<p>Paid {money(v.paid)} · Outstanding {money(balance(v))} {v.method}</p>}
{v.payments.map((p,i)=><p key={i}>{fmt(p.date)} · {p.method} · {money(p.amount)}</p>)}
<div className="actions"><button type="button" onClick={()=>window.print()}><Printer/>Print / PDF</button>
{v.type==='Quote'?v.converted?<strong>Converted to {v.converted}</strong>:<button type="button" className="gold" onClick={()=>add('Invoice',{quote:v.id,customer:v.customer,channel:v.channel,notes:v.notes,items:v.items.map(i=>({...i,lid:lots.find(l=>l.pid===i.pid&&open(l)>=i.qty)?.id||''}))})}>Convert to invoice</button>:balance(v)>0&&<button type="button" className="gold" onClick={()=>add('Payment',{id:v.id,amount:balance(v)})}>Record payment</button>}</div></>:a.lotView?<><p>{a.lotView.name} · {fmt(a.lotView.date)} · {open(a.lotView)} remaining</p>{documents(docs.filter(d=>d.items?.some(i=>i.lot===a.lotView.lot)&&d.type!=='Quote'))}</>:<>
{type==='Team'?<>
{test?<><p>Enter your private owner or employee code to open the shared inventory.</p>
<label>FieldStock access code<input required autoComplete="current-password" type="password" value={a.code||''} onChange={e=>change({code:e.target.value})} placeholder="Enter your code"/></label>
<p>Records stay in the business database. Reloading signs you out.</p>
<div className="actions"><button type="button" onClick={()=>M(null)}>Try local demo</button><button className="gold" disabled={busy}>{busy?'Connecting…':'Sign in'}</button></div></>:<>
<strong>{real.label} · {real.scope}</strong><p>{company.name} · Revision {real.rev}. Sync to load other users’ changes.</p>
<div className="line"><button type="button" disabled={busy} onClick={()=>syncBook()}><RefreshCw/>Sync now</button>
<button type="button" onClick={()=>download(JSON.stringify(real.b,null,2),'FieldStock-backup.json')}><Download/>Export backup</button></div>
{real.scope==='owner'&&<><hr/><h3>Team access</h3>
<p>Editors can change inventory and billing. Viewers can read and export records. Give each person a separate code.</p>
<div className="fields">{field('Member name','label')}{sel('Role','scope',['viewer','editor'])}</div>
<button disabled={busy} className="gold"><Plus/>Create team code</button>
{a.issued&&<div className="issued"><p>Copy this code now. It is shown only once. Send it privately.</p><textarea readOnly value={a.issued} onFocus={e=>e.target.select()}/><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(a.issued);notify('Copied')}catch{E('Select and copy the code manually.')}}}>Copy code</button></div>}
<button type="button" disabled={busy} onClick={()=>members('members')}>Show team members</button>
{a.members?.length===0&&<small>No active team members</small>}
{a.members?.map(m=><div className="line member" key={m.id}><div>{m.label}<small>{m.scope}</small></div><button type="button" disabled={busy} onClick={()=>a.remove===m.id?members('remove',{id:m.id}):change({remove:m.id})}>{a.remove===m.id?'Confirm removal':'Revoke'}</button></div>)}</>}
<hr/><button type="button" disabled={busy} onClick={leave}>Sign out and return to demo</button>
</>}
{err&&<p role="alert">{err}</p>}</>:
type==='Reset'?<><p>Clear all business details and records in this tab? This cannot be undone.</p><button type="button" onClick={()=>download(JSON.stringify(b,null,2),'FieldStock.json')}><Download/>Export records first</button><div className="actions"><button type="button" onClick={()=>M(null)}>Cancel</button><button className="danger">Clear demo</button></div></>:type==='Create'?<div className="fields">{['Invoice','Quote','Product','Purchase','Customer','Expense'].map(t=><button key={t} className="outline" type="button" onClick={()=>add(t)}><Plus/>{t}</button>)}</div>:needs?<><p>{needs==='Product'?'Add a product to get started. You can enter any stock you already have.':needs==='Purchase'?'Record a purchase to make stock available for this invoice.':'Add a customer for this '+type.toLowerCase()+'.'}</p><button className="gold" type="button" onClick={()=>add(needs,{resume:a.resume||type})}><Plus/>{needs==='Purchase'?'Record purchase':'Add '+needs.toLowerCase()}</button></>:<>
<div className="fields">
{!sale&&!pay&&field(({Purchase:'Supplier',Expense:'Expense category',Settings:'Business name'})[type]||type+' name','name')}
{['Customer','Settings'].includes(type)&&<>{opt('Phone','phone')}{opt('Address','address')}{opt('GSTIN','gstin')}</>}
{type==='Product'&&<>{a.id?<label>Unit<strong>{a.unit}</strong></label>:sel('Unit','unit',['kg','g','piece','bag','box','litre','pack','metre','tonne'])}{num('Selling price (₹)','rate')}{num('Minimum stock','min')}{opt('HSN code','hsn')}{num('GST (%)','gst')}{!a.id&&<>{num('Opening quantity','opening')}{+a.opening>0&&num('Cost per unit (₹)','openingCost')}</>}</>}
{(sale||buy||pay||type==='Expense')&&field('Date','date','date')}
{sale&&<>{sel('Customer','customer',people)}{field('Due / valid until','due','date',null,true)}</>}
{(sale||buy||type==='Expense')&&sel('Sales channel','channel',channels)}
{buy&&<>{field('Product','pid','text',products,false,a,x=>change({...x,gst:products.find(p=>p.id===+x.pid)?.gst||0}))}{opt('Lot number (auto if blank)','lot')}{num('Quantity','qty')}{num('Unit cost before GST (₹)','cost')}{num('GST (%)','gst')}{field('Expiry (optional)','expiry','date',null,true)}</>}
{(type==='Expense'||pay)&&num('Amount (₹)','amount')}
</div>
{sale&&a.items.map((i,j)=>{let update=x=>change({items:a.items.map((o,k)=>j===k?{...o,...x}:o)}),available=lots.filter(l=>l.pid===+i.pid&&open(l)>0&&(!l.expiry||l.expiry>=a.date)&&l.date<=a.date)
return <div key={j} className="row">
{field('Product','pid','text',products,false,i,x=>{let p=products.find(p=>p.id===+x.pid);let available=lots.filter(l=>l.pid===p?.id&&usable(l,a.date)).sort((u,v)=>(u.expiry||'9999').localeCompare(v.expiry||'9999')||u.date.localeCompare(v.date));update({...x,lid:available[0]?.id||'',rate:p?.rate||0,gst:p?.gst||0})})}
{type==='Invoice'&&field(i.pid&&!available.length?'No stock · record purchase':'Lot / available','lid','text',available.map(l=>({id:l.id,name:l.lot+' · '+open(l)+' '+products.find(p=>p.id===l.pid).unit})),false,i,update)}
{['qty','rate','discount','gst'].map((key,n)=><div key={key}>{field(['Qty','Rate ₹','Disc. %','GST %'][n],key,'number',null,false,i,update)}</div>)}
<button type="button" disabled={a.items.length===1} aria-label="Remove item" onClick={()=>change({items:a.items.filter((_,k)=>j!==k)})}><Trash2/></button></div>})}
{sale&&<button type="button" onClick={()=>change({items:[...a.items,blank]})}><Plus/>Add item</button>}
{totals&&<div className="line sum"><div>GST {money(totals.tax)}{type!=='Quote'&&<small>Balance {money(a.full?0:totals.total-a.paid)}</small>}</div><h3>Total {money(totals.total)}</h3></div>}
{(buy||type==='Invoice')&&<label className="check"><input type="checkbox" checked={!!a.full} onChange={e=>change({full:e.target.checked})}/>Paid in full</label>}
<div className="fields">
{(buy||type==='Invoice')&&!a.full&&num('Paid now (₹)','paid')}
{(buy||type==='Invoice'||pay||type==='Expense')&&sel('Payment method','method',['Cash','UPI','Bank transfer','Card','Cheque'])}
{(buy||sale||type==='Expense')&&opt('Notes','notes')}</div>
{type==='Settings'&&<button type="button" onClick={()=>download(JSON.stringify(b,null,2),'FieldStock.json')}><Download/>Export all records</button>}
{err&&<p role="alert">{err}</p>}<div className="actions"><button type="button" disabled={busy} onClick={()=>M(null)}>Cancel</button><button className="gold" disabled={busy||real?.scope==='viewer'}>{busy?'Saving…':a.resume?'Save & continue':type==='Settings'?'Save changes':'Save '+type.toLowerCase()}</button></div>
</>}</>}</form></div>}</>}

import {createRoot} from "react-dom/client";createRoot(document.getElementById("app")).render(<Page/>);