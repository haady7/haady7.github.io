'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const repo='https://github.com/haady7/';
const links='target="_blank" rel="noopener noreferrer"';
const projects=[
 {key:'shelf',name:'Real-Time Stock Management System',college:true,type:'ai',repo:'Real-Time-Stock-Management-System-for-Retail-Store',
  headline:'Shelf monitoring',stack:['YOLOv8','OpenCV','Roboflow','Python','Google Colab'],
  intro:'Detects empty and filled shelf sections in store footage so staff can see where to restock.',
  problem:'A store can have inventory in the back room and an empty shelf on the shop floor. A sales database alone can miss that gap.',
  solution:'Our team used Roboflow to prepare shelf images and YOLOv8 to classify shelf regions as filled or empty. OpenCV draws the detections over each frame, so staff can spot empty sections.',
  tip:'Project output',step:'The annotated image above comes from the repository. The boxes show the areas that the model identified on a store shelf.',image:'assets/shelf.webp'},
 {key:'hand',name:'Hand Gesture Recognition System',college:true,type:'ai',repo:'hand-gesture-recognition-system',
  headline:'Webcam gesture classification',stack:['MediaPipe','TensorFlow','OpenCV','Python','Keras'],
  intro:'Reconstructs a webcam demo that labels static hand poses such as “peace” and “thumbs up” using a pretrained model.',
  problem:'A camera captures the whole scene, but the useful signal for a gesture is the relative position of the fingers.',
  solution:'MediaPipe detects 21 landmarks on one hand. The Python pipeline passes their coordinates to a Keras classifier, then OpenCV draws the hand skeleton and predicted label over the video.',
  tip:'Scope',step:'The repository reconstructs the webcam inference pipeline. The original model and label files are required separately. The project covers a limited set of gestures.'},
 {key:'price',name:'PriceWatch',type:'backend',repo:'ecommerce-price-tracker',
  headline:'Price drop tracker',stack:['Python','Flask','MySQL','JavaScript','APScheduler'],
  intro:'Tracks a product’s price over time and alerts the shopper when it reaches their target.',
  problem:'A shopper wants to buy headphones below ₹23,000 without checking the listing every day.',
  solution:'The Python app checks product listings every six hours, stores price readings in MySQL and can send an email through SMTP.',
  tip:'Example alert',step:'If the headphones drop from ₹24,990 to ₹22,500, the price falls below the shopper’s ₹23,000 target and triggers an email alert.'},
 {key:'order',name:'OrderFlow',type:'backend',repo:'orderflow-ecommerce-api',
  headline:'Orders and payments API',stack:['FastAPI','MySQL','Docker','SQLAlchemy','JWT','Razorpay'],
  intro:'An e-commerce API that reserves inventory and handles checkout retries without duplicate orders.',
  problem:'A customer clicks checkout, the connection drops and they try again. The store should create one order and reserve the items only once.',
  solution:'I used an idempotency key to recognise a repeated checkout request. A database transaction reserves stock and records the order details together. Role checks separate customers from administrators.',
  tip:'Testing the flow',step:'Automated tests cover duplicate checkout requests, mock payments and inventory recovery after failed payments. The local demo simulates payments. Razorpay is an optional integration.'},
 {key:'link',name:'LinkPulse',type:'backend',repo:'distributed-url-analytics',
  headline:'URL shortener and analytics',stack:['FastAPI','Redis','Celery','MySQL','Docker'],
  intro:'Shortens links and records clicks in the background so visitors can reach their destination sooner.',
  problem:'Writing an analytics record for every click can delay a redirect, especially when several people open a link at once.',
  solution:'The FastAPI endpoint looks up the short code and queues a click event in Redis. A Celery worker writes the analytics to MySQL separately. Redis also shares rate limits across API instances.',
  tip:'Design decision',step:'The dashboard can lag behind the latest click while the queue drains. The redirect does not have to wait for the analytics insert.'},
 {key:'upi',name:'UPI data pipeline',type:'data',repo:'upi-data-engineering-pipeline',
  headline:'Transaction data engineering',stack:['Python','SQL','Parquet','PostgreSQL','Docker'],
  intro:'Validates synthetic UPI transactions and prepares them for SQL reports on volume and payment trends.',
  problem:'Duplicate transactions or missing values can distort daily payment totals. A repeat run should also leave the warehouse counts consistent.',
  solution:'I built a repeatable pipeline that generates sample events, checks ranges and duplicates, normalises fields and writes Parquet files. An optional PostgreSQL load updates rows by transaction ID.',
  tip:'Example analysis',step:'The SQL queries compare daily payment values, city-level activity and payment types. The project uses only synthetic data.'}
];
const categories={ai:'AI & ML',backend:'Backend',data:'Data engineering'};
function projectLabel(p){
 const symbol=p.college?'cap':p.type==='data'?'database':'code';
 return '<div class="project-label">'+icon(symbol)+(p.college?'College project':categories[p.type])+'</div>';
}
function hand(){
 const points=[[130,184],[99,156],[77,135],[60,110],[48,86],[104,105],[91,76],[81,51],[72,28],[132,94],[133,60],[134,34],[135,12],[157,102],[173,76],[181,55],[188,35],[175,121],[196,106],[210,91],[221,75]];
 const path=[0,1,2,3,4,2,5,6,7,8,6,5,9,10,11,12,10,9,13,14,15,16,14,13,17,18,19,20,18,17,0,5,13,0,9,17];
 return '<svg viewBox="0 0 270 201"><path d="M49 29V10h21M197 10h21v20M49 165v21h22m126 0h21v-21" stroke="#e6c4a1" stroke-width="1.5" fill="none"/><polyline points="'+path.map(i=>points[i].join(',')).join(' ')+'" stroke="#f6a968" stroke-width="1.8" fill="none"/>'+points.map(([x,y])=>'<circle fill="#fff0d9" r="3.6" cx="'+x+'" cy="'+y+'"/>').join('')+'</svg>';
}
function art(p){
 const covers={
  price:'<div class="mini-chart"><div class="mini-top"><img src="assets/headphones.webp" alt=""><span>Sony WH-1000XM5<small>Price history</small></span><b>₹24,990</b></div><svg viewBox="0 0 261 88"><path d="M1 20H260M1 42H260M1 64H260" stroke="#e4e2d8" stroke-dasharray="3 3"/><path d="M1 10L22 18 35 14 56 33 69 31 83 28 100 44 120 31 137 37 148 32 168 47 191 58 211 46 227 57 242 53 258 66V88H1Z" fill="#faece4"/><path d="M1 10L22 18 35 14 56 33 69 31 83 28 100 44 120 31 137 37 148 32 168 47 191 58 211 46 227 57 242 53 258 66" fill="none" stroke="#b44927" stroke-linejoin="round" stroke-width="2.8"/><circle r="3" fill="#b44927" cx="258" cy="66"/><path d="M0 80H260" stroke="#46805b" stroke-dasharray="4 3" stroke-width="1.4"/></svg></div>',
  order:'<div class="mini-code"><div class="dots"><i></i><i></i><i></i><span>OrderFlow API · Response excerpt</span></div><div class="post"><b>POST</b> /api/v1/orders/checkout</div><div class="snippet">{<br>&nbsp;&nbsp;<em>"id"</em>: <strong>1024</strong>,<br>&nbsp;&nbsp;<em>"status"</em>: <b>"pending_payment"</b><br>}</div></div>',
  shelf:'<img src="assets/shelf.webp" alt=""><div class="viewfinder"><i></i><i></i><i></i><i></i></div>',
  hand:hand(),
  link:'<div class="link-chart"><div>'+icon('link')+' LinkPulse</div><div class="bars">'+[16,22,36,23,44,51,39,68,59,38,48,79,61,66,91,86,100].map(n=>'<i style="height:'+n+'%"></i>').join('')+'</div></div>',
  upi:'<div class="flow"><div>'+icon('code')+'CSV</div><i></i><div>'+icon('box')+'Parquet</div><i></i><div>'+icon('database')+'SQL</div></div>'
 };
 return '<div class="artwork '+p.key+'" aria-hidden="true">'+covers[p.key]+'</div>';
}
function tags(stack){
 return '<div class="tags">'+stack.map(t=>'<span>'+t+'</span>').join('')+'</div>'
}
function actionLinks(p){
 return '<a '+links+' href="'+repo+p.repo+'" aria-label="'+p.name+' source code on GitHub">'+icon('git')+'GitHub</a>';
}
$('#cards').innerHTML=projects.map((p,i)=>'<article class="project" data-type="'+p.type+'"'+(p.college?' data-college':'')+'>'+art(p)+'<div class="info">'+projectLabel(p)+'<h3><button aria-haspopup="dialog" data-project="'+i+'">'+p.name+'</button></h3><p>'+p.intro+'</p>'+tags(p.stack.slice(0,3))+'<div class="project-bottom"><span>View details</span>'+actionLinks(p)+'</div></div></article>').join('');
const panel=$('dialog');
$$('[data-project]').forEach(el=>el.addEventListener('click',()=>{
 const p=projects[Number(el.dataset.project)];
 $('#project-body').innerHTML='<div class="category">'+(p.college?'College project · ':'')+categories[p.type]+'</div><h2 id="project-title">'+p.name+'</h2>'+tags(p.stack)+
 (p.image?'<img class="original" alt="Actual shelf detections overlaid on a retail aisle" src="'+p.image+'">':'')+
 '<h3>The problem</h3><p>'+p.problem+'</p><h3>The approach</h3><p>'+p.solution+'</p><h3>'+p.tip+'</h3><p>'+p.step+'</p>'+
 '<div class="project-actions">'+actionLinks(p)+'</div>';
 panel.showModal();panel.scrollTop=0;
}));
$('#close-panel').addEventListener('click',()=>panel.close());
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
$$('[data-filter]').forEach(el=>el.addEventListener('click',()=>{
 const filter=el.dataset.filter;
 $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)));
 let count=0;
 $$('.project').forEach(c=>{
   c.hidden=filter!=='all'&&c.dataset.type!==filter;
   if(!c.hidden)count++
 });
 $('#result').textContent=count+' project'+(count===1?'':'s')+' shown';
}));
$('.tabs').hidden=false;
const menu=$('.menu-btn');
function toggleNav(open){
 $('header').classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.querySelector('use').setAttribute('href',open?'#close':'#dots');
}
menu.addEventListener('click',e=>{const open=menu.getAttribute('aria-expanded')!=='true';toggleNav(open);if(open&&e.detail===0)nav[0].focus()});
document.addEventListener('click',e=>{if(!e.target.closest('.menu-btn'))toggleNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('header').classList.contains('open')){toggleNav(false);menu.focus()}});
$('header').addEventListener('focusout',e=>{if(!$('header').contains(e.relatedTarget))toggleNav(false)});
const nav=$$('#nav a');
function mark(){
 const section=[...nav].reverse().find(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.32)??nav[0];
 nav.forEach(a=>{if(a===section)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
mark();window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>720)toggleNav(false);mark()});
let copyTimeout;
$('#copy').addEventListener('click',async()=>{
 const email=$('.email').textContent.trim();
 let ok=false;
 try{await navigator.clipboard.writeText(email);ok=true}
 catch{
  const range=document.createRange();range.selectNodeContents($('.email'));
  const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
  try{ok=document.execCommand('copy')}catch{}
  if(ok)sel.removeAllRanges();
 }
 $('#copied').textContent=ok?'Email copied':'Email selected. Use Copy to save it.';
 if(ok)$('#copy use').setAttribute('href','#check');
 clearTimeout(copyTimeout);copyTimeout=setTimeout(()=>{$('#copied').textContent='';$('#copy use').setAttribute('href','#copyicon')},3000);
});
