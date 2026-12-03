(() => {
'use strict';
const $ = id => document.getElementById(id);
const learnTabs = [...document.querySelectorAll('.learn-nav [role="tab"]')];
function chooseLearn(tab) {
  learnTabs.forEach(t => {const active = t === tab; t.setAttribute('aria-selected', String(active)); t.tabIndex = active ? 0 : -1; $(t.getAttribute('aria-controls')).hidden = !active;});
  if (tab.id === 'learn-tab-studios') requestAnimationFrame(drawGlobe);
}
learnTabs.forEach((tab,i) => {
  tab.addEventListener('click', () => chooseLearn(tab));
  tab.addEventListener('keydown', e => {let next; if(e.key==='ArrowRight') next=(i+1)%learnTabs.length; if(e.key==='ArrowLeft')next=(i+learnTabs.length-1)%learnTabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=learnTabs.length-1;if(next!==undefined){e.preventDefault();chooseLearn(learnTabs[next]);learnTabs[next].focus();}});
});
const studios = [
{id:'singapore',city:'Singapore',lat:1.3521,lon:103.8198,zone:'Asia/Singapore',label:'SGT · UTC+08:00'},
{id:'tokyo',city:'Tokyo',lat:35.6762,lon:139.6503,zone:'Asia/Tokyo',label:'JST · UTC+09:00'},
{id:'sydney',city:'Sydney',lat:-33.8688,lon:151.2093,zone:'Australia/Sydney',label:'AEST · UTC+10:00'},
{id:'dubai',city:'Dubai',lat:25.2048,lon:55.2708,zone:'Asia/Dubai',label:'GST · UTC+04:00'},
{id:'london',city:'London',lat:51.5074,lon:-.1278,zone:'Europe/London',label:'BST · UTC+01:00'},
{id:'new-york',city:'New York',lat:40.7128,lon:-74.006,zone:'America/New_York',label:'EDT · UTC−04:00'},
{id:'san-francisco',city:'San Francisco',lat:37.7749,lon:-122.4194,zone:'America/Los_Angeles',label:'PDT · UTC−07:00'},
{id:'nairobi',city:'Nairobi',lat:-1.2921,lon:36.8219,zone:'Africa/Nairobi',label:'EAT · UTC+03:00'}
];
const radians = d => d*Math.PI/180;
function distance(s){const a=Math.sin(radians(s.lat-1.3521)/2)**2+Math.cos(radians(1.3521))*Math.cos(radians(s.lat))*Math.sin(radians(s.lon-103.8198)/2)**2;return Math.round(6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)));}
studios.forEach(s => s.distance=distance(s)); studios.sort((a,b)=>a.distance-b.distance);
let studio=studios[0],lon=103.8198,lat=12,drag=null,chosenTime='';
const times=['09:00','10:30','13:00','14:30','16:00'];
let bookings=[];
try{const data=JSON.parse(localStorage.getItem('cognova-demo-bookings')||'[]');if(Array.isArray(data))bookings=data.filter(b=>b && typeof b.id==='string' && studios.some(s=>s.id===b.studio) && window.COGNOVA_CATALOG.some(p=>p.id===b.pack) && /^2045-06-(1[2-9]|2[0-5])$/.test(b.date) && times.includes(b.time) && ['Studio session','Certified test'].includes(b.type));}catch{}
function saveBookings(){try{localStorage.setItem('cognova-demo-bookings',JSON.stringify(bookings));}catch{}}
const dateFormat = value => new Date(value+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
for(let day=12;day<=25;day++){const option=document.createElement('option');option.value=`2045-06-${day}`;option.textContent=dateFormat(option.value);$('booking-date').append(option);}
function refreshPacks(){const value=$('booking-pack').value;$('booking-pack').replaceChildren();const saved=[...selected];const packs=[...window.COGNOVA_CATALOG].sort((a,b)=>Number(saved.includes(b.id))-Number(saved.includes(a.id)));packs.forEach(p=>{const option=document.createElement('option');option.value=p.id;option.textContent=p.title+(saved.includes(p.id)?' · Selected':'');$('booking-pack').append(option);});if(packs.some(p=>p.id===value))$('booking-pack').value=value;}
window.addEventListener('cognova-selection-change',refreshPacks);refreshPacks();
function renderTimes(){chosenTime='';$('time-slots').replaceChildren();times.forEach(time=>{const busy=bookings.some(b=>b.studio===studio.id&&b.date===$('booking-date').value&&b.time===time);const label=document.createElement('label');label.className='time-option';const input=document.createElement('input');input.type='radio';input.name='slot';input.value=time;input.required=true;input.disabled=busy;input.addEventListener('change',()=>{chosenTime=time;$('booking-message').textContent='';});const text=document.createElement('span');text.textContent=time+(busy?' · Booked':'');label.append(input,text);$('time-slots').append(label);});}
function chooseStudio(s,rotate=true){studio=s;if(rotate){lon=s.lon;lat=Math.max(-25,Math.min(40,s.lat));}$('booking-studio-title').textContent=`${s.city} Studio`;$('booking-studio-distance').textContent=s.distance===0?'Nearest to you · Singapore':`${s.distance.toLocaleString()} km from Singapore · Approximate straight-line distance`;$('booking-timezone').textContent=s.label;document.querySelectorAll('[data-studio]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studio===s.id)));$('booking-message').textContent='';renderTimes();drawGlobe();}
studios.forEach(s=>{const b=document.createElement('button');b.type='button';b.dataset.studio=s.id;b.textContent=s.city+(s.distance===0?' · Nearest':` · ${s.distance.toLocaleString()} km`);b.setAttribute('aria-pressed',String(s===studio));b.addEventListener('click',()=>chooseStudio(s));$('studio-list').append(b);});
$('studio-network-count').textContent=`${studios.length} Studios`;
$('nearest-studio').addEventListener('click',()=>chooseStudio(studios[0]));$('booking-date').addEventListener('change',()=>{renderTimes();$('booking-message').textContent='';});
function renderBookings(){const list=$('appointments-list');list.replaceChildren();$('overview-bookings').textContent=bookings.length;if(!bookings.length){const empty=document.createElement('p');empty.className='appointments-empty';empty.textContent='No upcoming appointments. Choose a Studio and a time to book your next session.';list.append(empty);return;}[...bookings].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(b=>{const s=studios.find(s=>s.id===b.studio),p=window.COGNOVA_CATALOG.find(p=>p.id===b.pack);const card=document.createElement('article');card.className='appointment-card';const content=document.createElement('div');const title=document.createElement('h4');title.textContent=p.title;const where=document.createElement('p');where.textContent=`${s.city} Studio · ${b.type}`;const when=document.createElement('p');when.textContent=`${dateFormat(b.date)} · ${b.time} · ${s.label}`;const ref=document.createElement('small');ref.textContent=`Confirmation · ${b.id}`;content.append(title,where,when,ref);const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel appointment';cancel.setAttribute('aria-label',`Cancel ${p.title} on ${dateFormat(b.date)} at ${b.time}`);cancel.addEventListener('click',()=>{bookings=bookings.filter(x=>x.id!==b.id);saveBookings();renderBookings();renderTimes();$('booking-message').textContent='Appointment cancelled.';});card.append(content,cancel);list.append(card);});}
$('booking-form').addEventListener('submit',e=>{e.preventDefault();if(!chosenTime){$('booking-message').textContent='Choose an available time.';return;}if(bookings.some(b=>b.studio===studio.id&&b.date===$('booking-date').value&&b.time===chosenTime)){$('booking-message').textContent='That slot is already booked. Please select another time.';renderTimes();return;}bookings.push({id:'CGN-'+(window.crypto?.randomUUID?.()||String(Date.now())).slice(0,8).toUpperCase(),studio:studio.id,pack:$('booking-pack').value,type:$('booking-type').value,date:$('booking-date').value,time:chosenTime});saveBookings();renderBookings();renderTimes();$('booking-message').textContent='Appointment confirmed. Find it in My appointments below.';});
// Coarse geographic outlines for the orthographic globe.
const continents=[[[ -168,72],[-135,70],[-125,58],[-123,48],[-117,32],[-104,23],[-88,16],[-83,9],[-77,8],[-86,23],[-81,25],[-80,33],[-66,46],[-54,53],[-65,61],[-95,73],[-168,72]], [[-81,12],[-66,10],[-49,-2],[-35,-8],[-42,-22],[-53,-34],[-67,-55],[-75,-43],[-80,-10],[-81,12]], [[-54,60],[-42,60],[-20,75],[-35,83],[-60,80],[-54,60]], [[-10,36],[-10,51],[6,56],[20,70],[35,70],[30,56],[43,45],[30,37],[15,38],[-10,36]], [[-17,35],[10,37],[33,31],[43,12],[51,12],[40,-12],[30,-34],[17,-35],[10,-15],[-1,5],[-17,15],[-17,35]], [[30,38],[40,55],[62,70],[110,75],[160,65],[178,53],[145,46],[135,34],[123,23],[108,20],[108,10],[103,1],[98,9],[90,22],[80,8],[72,22],[58,25],[50,13],[43,13],[35,30],[30,38]], [[113,-22],[122,-14],[136,-12],[146,-18],[153,-28],[146,-39],[130,-34],[115,-35],[113,-22]], [[96,5],[105,-5],[118,-9],[130,-8],[140,-6],[149,-8],[141,-2],[130,0],[120,1],[112,5],[105,1],[96,5]], [[130,32],[139,36],[145,44],[141,45],[135,35],[130,32]], [[47,-13],[50,-16],[47,-25],[44,-24],[47,-13]], [[166,-35],[178,-38],[172,-46],[166,-46],[174,-39],[166,-35]]];
const canvas=$('studio-globe'),ctx=canvas.getContext('2d');
const W=800,H=700,R=285,CX=W/2,CY=H/2;
function project(longitude,latitude){const p=radians(latitude),l=radians(longitude-lon),c=radians(lat);return {x:CX+R*Math.cos(p)*Math.sin(l),y:CY-R*(Math.cos(c)*Math.sin(p)-Math.sin(c)*Math.cos(p)*Math.cos(l)),z:Math.sin(c)*Math.sin(p)+Math.cos(c)*Math.cos(p)*Math.cos(l)};}
function line(coords,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();let visible=false;coords.forEach(([a,b])=>{const p=project(a,b);if(p.z>0){if(visible)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);visible=true;}else visible=false;});ctx.stroke();}
function drawGlobe(){if(!ctx)return;ctx.clearRect(0,0,W,H);const grad=ctx.createRadialGradient(290,230,40,CX,CY,R);grad.addColorStop(0,'#25476b');grad.addColorStop(1,'#102439');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(CX,CY,R,0,Math.PI*2);ctx.fill();for(let a=-180;a<180;a+=30){const coords=[];for(let b=-90;b<=90;b+=2)coords.push([a,b]);line(coords,'#51779a40');}for(let b=-60;b<=60;b+=30){const coords=[];for(let a=-180;a<=180;a+=2)coords.push([a,b]);line(coords,'#51779a40');}continents.forEach(points=>{const densified=[];for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i];const n=Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))/2);for(let j=0;j<=n;j++)densified.push([a+(c-a)*j/n,b+(d-b)*j/n]);}line(densified,'#91b5cb',1.4);});ctx.strokeStyle='#7ca4c955';ctx.beginPath();ctx.arc(CX,CY,R,0,Math.PI*2);ctx.stroke();$('globe-markers').replaceChildren();studios.forEach(s=>{const p=project(s.lon,s.lat);if(p.z<.04)return;const button=document.createElement('button');button.className='globe-marker'+(s.id===studio.id?' active':'');button.style.left=`${p.x/W*100}%`;button.style.top=`${p.y/H*100}%`;button.textContent=s.city;button.setAttribute('aria-label',`Select ${s.city} Studio`);button.setAttribute('aria-pressed',String(s.id===studio.id));button.addEventListener('click',()=>chooseStudio(s));$('globe-markers').append(button);});}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;lon-=(e.clientX-drag.x)*.35;lat=Math.max(-65,Math.min(65,lat+(e.clientY-drag.y)*.25));drag={x:e.clientX,y:e.clientY};drawGlobe();});['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,()=>drag=null));canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')lon-=15;if(e.key==='ArrowRight')lon+=15;if(e.key==='ArrowUp')lat=Math.min(65,lat+10);if(e.key==='ArrowDown')lat=Math.max(-65,lat-10);if(e.key==='Home'){lon=103.8198;lat=12;}drawGlobe();});
const certificates=[{title:'Python Programming',date:'2045-04-18',id:'CC-2045-PY-48213',category:'Technology',score:'96 / 100',studio:'Singapore'},{title:'Mandarin',date:'2045-02-06',id:'CC-2045-MD-31907',category:'Languages',score:'92 / 100',studio:'Singapore'},{title:'Digital Skills',date:'2044-11-22',id:'CC-2044-DS-77450',category:'Foundation Catalog',score:'98 / 100',studio:'Singapore'}];
const logoSvg='<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M29 8a15 15 0 1 0 0 24M30 14a8 8 0 1 0 0 12"/><circle cx="30" cy="20" r="3"/></svg>';
function certificateElement(c){
  const frame=document.createElement('div');frame.className='cert-frame';
  frame.innerHTML=`<div class="cert">
    <div class="cert-top"><span class="cert-brand">${logoSvg}Cognova Certified</span><span class="cert-id">${c.id}</span></div>
    <div class="cert-body">
      <p class="cert-kicker">Certificate of Proficiency</p>
      <p class="cert-small">This certifies that</p>
      <p class="cert-name">Maya Tan</p>
      <p class="cert-small">has passed the Cognova Certified test in</p>
      <p class="cert-skill">${c.title}</p>
      <p class="cert-meta">${c.category} SkillPack · Benchmark score ${c.score}</p>
    </div>
    <div class="cert-foot">
      <div class="cert-sign"><span class="cert-signature">Arjun Rao</span><span class="cert-line"></span><b>Dr. Arjun Rao</b><span>Co-founder &amp; CEO</span></div>
      <div class="cert-seal" aria-hidden="true"><div>${logoSvg}</div></div>
      <div class="cert-sign"><span class="cert-signature">Wei Chen</span><span class="cert-line"></span><b>Dr. Wei Chen</b><span>Co-founder &amp; Chief Scientist</span></div>
    </div>
    <div class="cert-strip"><span>Issued ${dateFormat(c.date)} · ${c.studio} Studio</span><span>Cognova Technologies · Singapore</span></div>
  </div>`;
  return frame;
}
const certDialog=document.createElement('dialog');certDialog.className='cert-dialog';certDialog.setAttribute('aria-label','Certificate');
certDialog.innerHTML=`<div class="cert-dialog-bar"><div><p class="cert-dialog-label">Cognova Certified</p><h3 class="cert-dialog-title"></h3></div><button class="cert-close" type="button" aria-label="Close certificate">×</button></div><div class="cert-dialog-view"></div><div class="cert-details"><div><span>Status</span><b class="cert-valid">Valid</b></div><div><span>Holder</span><b>Maya Tan</b></div><div><span>Issued</span><b class="cert-d-date"></b></div><div><span>Certificate ID</span><b class="cert-d-id"></b></div><button type="button" class="cert-copy">Copy ID</button></div>`;
document.body.append(certDialog);
certDialog.querySelector('.cert-close').addEventListener('click',()=>certDialog.close());
certDialog.addEventListener('click',e=>{if(e.target===certDialog)certDialog.close();});
const copyButton=certDialog.querySelector('.cert-copy');
copyButton.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(copyButton.dataset.id);copyButton.textContent='Copied';}catch{copyButton.textContent=copyButton.dataset.id;}setTimeout(()=>copyButton.textContent='Copy ID',1600);});
function openCertificate(c){
  certDialog.querySelector('.cert-dialog-title').textContent=c.title;
  certDialog.querySelector('.cert-dialog-view').replaceChildren(certificateElement(c));
  certDialog.querySelector('.cert-d-date').textContent=dateFormat(c.date);
  certDialog.querySelector('.cert-d-id').textContent=c.id;
  copyButton.dataset.id=c.id;copyButton.textContent='Copy ID';
  certDialog.showModal();
}
certificates.forEach(c=>{
  const card=document.createElement('button');card.type='button';card.className='certificate-card';
  card.setAttribute('aria-label',`View ${c.title} certificate`);
  const preview=certificateElement(c);preview.setAttribute('aria-hidden','true');
  const info=document.createElement('div');info.className='certificate-info';
  info.innerHTML=`<span><b>${c.title}</b><small>Issued ${dateFormat(c.date)}</small></span><span class="certificate-view">View →</span>`;
  card.append(preview,info);card.addEventListener('click',()=>openCertificate(c));
  $('certificate-grid').append(card);
});
chooseStudio(studios[0]);renderBookings();
})();
