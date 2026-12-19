const $=s=>document.querySelector(s);
const def={school:'Vidhyapeeth Senior Secondary School',addr:'Ajmer, Rajasthan',phone:'',pin:'1234',pre:'VSS',types:['Tuition fee','Admission fee','Bus fee','Exam fee','Books','Uniform'],classes:['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12']};
let D;try{D=JSON.parse(localStorage.getItem('vf'))}catch(e){}
D=D||{st:[],bl:[],cfg:def};D.cfg={...def,...D.cfg};
const save=()=>localStorage.setItem('vf',JSON.stringify(D));
const R=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const nm=id=>(D.st.find(x=>x.id==id)||{}).name||'Deleted student';
const pend=id=>D.bl.filter(b=>b.sid==id).reduce((s,b)=>s+(b.pay?-b.paid:b.total-b.paid),0);
let pg='home',arg=null,cur={items:[],sid:''},S={e:0,f:today().slice(0,8)+'01',t:today()};

function unlock(){if($('#pn').value===D.cfg.pin){sessionStorage.vok=1;$('#lk').style.display='none'}else $('#pe').textContent='Wrong PIN'}
if(sessionStorage.vok||!D.cfg.pin)$('#lk').style.display='none';
$('#pn').addEventListener('keydown',e=>{if(e.key==='Enter')unlock()});

function go(p,a){pg=p;arg=a;render()}
function render(){
$('#hs').textContent=D.cfg.school+', '+D.cfg.addr.split(',')[0];
$('#v').innerHTML=({home,stu,bil,rc,due,rep,set,hist})[pg](arg);
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===(pg==='rc'?'bil':pg==='hist'?'stu':pg)));
scrollTo(0,0)}

const rowB=b=>`<div class="r" onclick="go('rc',${b.id})"><span>${E(b.no)}<small>${E(nm(b.sid))} · ${b.date}</small></span><b>${R(b.paid)}</b></div>`;

function home(){const t=today(),m=t.slice(0,7);
const sm=f=>D.bl.filter(f).reduce((s,b)=>s+b.paid,0);
const tp=D.st.reduce((s,x)=>s+Math.max(0,pend(x.id)),0);
return `<div class="g2"><div class="m"><small>Today</small><b>${R(sm(b=>b.date===t))}</b></div><div class="m"><small>This month</small><b>${R(sm(b=>b.date.startsWith(m)))}</b></div><div class="m"><small>Pending fees</small><b style="color:#b3261e">${R(tp)}</b></div><div class="m"><small>Students</small><b>${D.st.length}</b></div></div>
<h3>Recent bills</h3>${D.bl.length?D.bl.slice(-6).reverse().map(rowB).join(''):'<p class="em">No bills yet. Tap New bill.</p>'}`}

function stuList(q){q=(q||'').toLowerCase();const l=D.st.filter(x=>(x.name+x.father+x.mobile).toLowerCase().includes(q));
return l.length?l.map(x=>`<div class="r"><span>${E(x.name)}<small>Class ${E(x.cls)}${x.sec?'-'+E(x.sec):''} · ${E(x.father)} · ${E(x.mobile)}</small></span><span class="acts"><button onclick="go('hist',${x.id})">History</button><button onclick="S.e=${x.id};go('stu')">Edit</button><button class="d" onclick="delS(${x.id})">Del</button></span></div>`).join(''):'<p class="em">No students found.</p>'}
function fl(v){$('#sl').innerHTML=stuList(v)}
function stu(){const e=S.e?D.st.find(x=>x.id==S.e)||{}:{};
return `<div class="card"><h3 style="margin-top:0">${S.e?'Edit':'Add'} student</h3><input id="n" placeholder="Student name" value="${E(e.name)}"><div class="two"><select id="c">${D.cfg.classes.map(c=>`<option ${c==e.cls?'selected':''}>${E(c)}</option>`).join('')}</select><input id="s" placeholder="Section" value="${E(e.sec)}"></div><input id="f" placeholder="Father's name" value="${E(e.father)}"><input id="mo" type="tel" maxlength="10" placeholder="Mobile number" value="${E(e.mobile)}"><button class="p" onclick="saveS()">Save student</button></div>
<input placeholder="Search student" oninput="fl(this.value)"><div id="sl">${stuList()}</div>`}
function saveS(){const n=$('#n').value.trim();if(!n)return alert('Enter student name');
const o={name:n,cls:$('#c').value,sec:$('#s').value.trim(),father:$('#f').value.trim(),mobile:$('#mo').value.trim()};
if(S.e){Object.assign(D.st.find(x=>x.id==S.e),o)}else D.st.push({id:Date.now(),...o});
S.e=0;save();go('stu')}
function delS(id){if(confirm('Delete this student? Old bills will stay.')){D.st=D.st.filter(x=>x.id!=id);save();go('stu')}}

function bil(){if(!D.st.length)return `<div class="card"><h3 style="margin-top:0">Add first student</h3><p style="margin:0 0 10px;color:var(--m)">No student yet. Add one to start the bill.</p><input id="qn" placeholder="Student name"><select id="qc">${D.cfg.classes.map(c=>`<option>${E(c)}</option>`).join('')}</select><input id="qf" placeholder="Father's name"><input id="qm" type="tel" maxlength="10" placeholder="Mobile number"><button class="p" onclick="qadd()">Save & start bill</button></div>`;
if(!D.st.find(x=>x.id==cur.sid))cur.sid=D.st[0].id;
const tot=cur.items.reduce((s,i)=>s+i.a,0);
return `<div class="card"><select onchange="cur.sid=this.value;go('bil')">${D.st.map(x=>`<option value="${x.id}" ${x.id==cur.sid?'selected':''}>${E(x.name)} (${E(x.cls)}${x.sec?'-'+E(x.sec):''})</option>`).join('')}</select><button style="margin-bottom:9px" onclick="go('stu')">+ New student</button>
${pend(cur.sid)>0?`<p style="margin:0 0 8px;color:#b3261e">Pending due: ${R(pend(cur.sid))}</p>`:''}
<div class="two"><select id="ty">${D.cfg.types.map(t=>`<option>${E(t)}</option>`).join('')}</select><input id="am" type="number" inputmode="numeric" placeholder="Amount"></div>
<button class="g" onclick="addI()">+ Add fee</button>
${cur.items.map((i,k)=>`<div class="r"><span>${E(i.t)}</span><span>${R(i.a)} <button class="d" onclick="cur.items.splice(${k},1);go('bil')">✕</button></span></div>`).join('')}
<div class="two"><input type="number" inputmode="numeric" placeholder="Discount" value="${cur.d||''}" oninput="cur.d=+this.value||0;sum()"><input type="number" inputmode="numeric" placeholder="Paid now (blank = full)" value="${cur.p??''}" oninput="cur.p=this.value;sum()"></div>
<select onchange="cur.mode=this.value">${['Cash','UPI','Cheque'].map(m=>`<option ${m==cur.mode?'selected':''}>${m}</option>`).join('')}</select>
<div class="sm" id="sm"></div><button class="p" onclick="saveB()">Save & make receipt</button></div>`}
function calc(){const tot=cur.items.reduce((s,i)=>s+i.a,0),net=Math.max(0,tot-(cur.d||0)),paid=(cur.p===undefined||cur.p==='')?net:+cur.p;return{tot,net,paid}}
function sum(){const c=calc(),e=$('#sm');if(e)e.innerHTML=`Total ${R(c.tot)}<br>After discount <b>${R(c.net)}</b><br>Paid ${R(c.paid)} · Due ${R(c.net-c.paid)}`}
function qadd(){const n=$('#qn').value.trim();if(!n)return alert('Enter student name');D.st.push({id:Date.now(),name:n,cls:$('#qc').value,sec:'',father:$('#qf').value.trim(),mobile:$('#qm').value.trim()});save();go('bil')}
function addI(){let a=+$('#am').value;if(!(a>0)&&$('#ty').value===D.cfg.types[0]){const s=D.st.find(x=>x.id==cur.sid)||{};a=+(D.cfg.fees||{})[s.cls]||0}if(!(a>0))return alert('Enter amount');cur.items.push({t:$('#ty').value,a});go('bil')}
function saveB(){if(!cur.items.length)return alert('Add at least one fee');const c=calc();
if(c.paid<0||c.paid>c.net)return alert('Paid amount is not valid');
const id=Date.now(),no=D.cfg.pre+'/'+new Date().getFullYear()+'/'+String(D.bl.length+1).padStart(3,'0');
D.bl.push({id,no,date:today(),sid:cur.sid,items:cur.items,disc:cur.d||0,total:c.net,paid:c.paid,mode:cur.mode||'Cash'});
save();cur={items:[],sid:cur.sid};go('rc',id)}

function rc(id){const b=D.bl.find(x=>x.id==id);if(!b)return '<p class="em">Receipt not found.</p>';
const s=D.st.find(x=>x.id==b.sid)||{name:'Deleted student'},c=D.cfg,due=b.pay?0:b.total-b.paid;
return `<div id="rc"><h2>${E(c.school)}</h2><div class="c">${E(c.addr)}${c.phone?' · '+E(c.phone):''}<br>Fee receipt</div>
<table><tr><td>Receipt no.</td><td>${E(b.no)}</td></tr><tr><td>Date</td><td>${b.date}</td></tr><tr><td>Student</td><td>${E(s.name)}</td></tr><tr><td>Class</td><td>${E(s.cls)}${s.sec?'-'+E(s.sec):''}</td></tr>
${b.items.map(i=>`<tr><td>${E(i.t)}</td><td>${R(i.a)}</td></tr>`).join('')}
${b.disc?`<tr><td>Discount</td><td>-${R(b.disc)}</td></tr>`:''}
<tr class="tt"><td>Paid (${E(b.mode)})</td><td>${R(b.paid)}</td></tr>${due?`<tr><td>Balance due</td><td>${R(due)}</td></tr>`:''}</table></div>
<div class="two" style="margin-top:10px"><button class="p" onclick="print()">Print</button><button class="g" onclick="wa(${b.id})">WhatsApp</button></div><div class="two"><button onclick="go('home')">Back</button><button class="d" onclick="delB(${b.id})">Delete bill</button></div>`}
function delB(id){if(confirm('Delete this bill? This cannot be undone.')){D.bl=D.bl.filter(x=>x.id!=id);save();go('home')}}
function wa(id){const b=D.bl.find(x=>x.id==id),s=D.st.find(x=>x.id==b.sid)||{},m=String(s.mobile||'').replace(/\D/g,'');
const t=`${D.cfg.school}\nReceipt ${b.no} (${b.date})\nStudent: ${s.name||''}\nPaid: ${R(b.paid)} (${b.mode})${b.pay?'':b.total-b.paid>0?'\nBalance due: '+R(b.total-b.paid):''}\nThank you.`;
open('https://wa.me/'+(m.length===10?'91'+m:m)+'?text='+encodeURIComponent(t),'_blank')}

function hist(id){const s=D.st.find(x=>x.id==id);if(!s)return '<p class="em">Student not found.</p>';const l=D.bl.filter(b=>b.sid==id).reverse();
return `<h3 style="margin-top:0">${E(s.name)} · Class ${E(s.cls)}</h3><div class="g2"><div class="m"><small>Total paid</small><b>${R(l.reduce((t,b)=>t+b.paid,0))}</b></div><div class="m"><small>Pending</small><b style="color:#b3261e">${R(Math.max(0,pend(id)))}</b></div></div><h3>Bills</h3>${l.length?l.map(rowB).join(''):'<p class="em">No bills yet.</p>'}<button onclick="go('stu')">Back</button>`}
function due(){const l=D.st.filter(x=>pend(x.id)>0);
return '<h3 style="margin-top:0">Pending fees</h3>'+(l.length?l.map(x=>`<div class="r"><span>${E(x.name)}<small>Class ${E(x.cls)} · ${E(x.mobile)}</small></span><span><b style="color:#b3261e">${R(pend(x.id))}</b> <button class="g" onclick="collect(${x.id})">Collect</button></span></div>`).join(''):'<p class="em">No pending fees.</p>')}
function collect(id){const p=pend(id),a=+prompt('Amount received (max '+p+')');if(!(a>0)||a>p)return alert('Enter a valid amount');
const bid=Date.now();D.bl.push({id:bid,no:D.cfg.pre+'/'+new Date().getFullYear()+'/'+String(D.bl.length+1).padStart(3,'0'),date:today(),sid:id,items:[{t:'Previous due payment',a}],disc:0,total:a,paid:a,mode:'Cash',pay:true});save();go('rc',bid)}

function rep(){const l=D.bl.filter(b=>b.date>=S.f&&b.date<=S.t),by=(k)=>l.reduce((o,b)=>{const x=k(b);o[x]=(o[x]||0)+b.paid;return o},{});
const row=o=>Object.entries(o).map(([k,v])=>`<div class="r"><span>${E(k)}</span><b>${R(v)}</b></div>`).join('')||'<p class="em">No data</p>';
return `<div class="two"><input type="date" value="${S.f}" onchange="S.f=this.value;go('rep')"><input type="date" value="${S.t}" onchange="S.t=this.value;go('rep')"></div>
<div class="m"><small>Total collected</small><b>${R(l.reduce((s,b)=>s+b.paid,0))}</b></div>
<h3>By payment mode</h3>${row(by(b=>b.mode))}<h3>By class</h3>${row(by(b=>'Class '+((D.st.find(x=>x.id==b.sid)||{}).cls||'?')))}<h3>Bills (${l.length})</h3>${l.slice().reverse().map(rowB).join('')}`}

function set(){const c=D.cfg;
return `<div class="card"><h3 style="margin-top:0">School details</h3><label>School name</label><input id="a1" placeholder="School name" value="${E(c.school)}"><label>Address</label><input id="a2" placeholder="Address" value="${E(c.addr)}"><label>Phone number (shown on receipt)</label><input id="a3" type="tel" placeholder="Phone" value="${E(c.phone)}"><div class="two"><div><label>Receipt prefix</label><input id="a4" placeholder="VSS" value="${E(c.pre)}"></div><div><label>App PIN</label><input id="a5" type="password" inputmode="numeric" placeholder="Blank = no lock" value="${E(c.pin)}"></div></div>
<label>Fee types (comma separated)</label><textarea id="a6" rows="2">${E(c.types.join(', '))}</textarea><label>Classes (comma separated)</label><textarea id="a7" rows="2">${E(c.classes.join(', '))}</textarea><label>Tuition fee by class (example: 1=500, 2=550)</label><textarea id="a8" rows="2">${E(Object.entries(c.fees||{}).map(([k,v])=>k+'='+v).join(', '))}</textarea><button class="p" onclick="saveC()">Save settings</button></div>
<div class="card"><h3 style="margin-top:0">Backup</h3><div class="two"><button onclick="bk()">Download backup</button><button onclick="$('#fi').click()">Restore backup</button></div><input id="fi" type="file" accept=".json" hidden onchange="rs(this.files[0])"></div>`}
function saveC(){const L=v=>v.split(',').map(x=>x.trim()).filter(Boolean);
D.cfg={school:$('#a1').value.trim()||def.school,addr:$('#a2').value.trim(),phone:$('#a3').value.trim(),pre:$('#a4').value.trim()||'VSS',pin:$('#a5').value.trim(),types:L($('#a6').value),classes:L($('#a7').value),fees:Object.fromEntries(L($('#a8').value).map(q=>q.split('=').map(x=>x.trim())).filter(q=>q[0]&&+q[1]>0).map(q=>[q[0],+q[1]]))};
if(!D.cfg.types.length)D.cfg.types=def.types;if(!D.cfg.classes.length)D.cfg.classes=def.classes;save();alert('Saved');go('set')}
function bk(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='vidyafee-backup-'+today()+'.json';a.click()}
function rs(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!Array.isArray(x.st)||!Array.isArray(x.bl))throw 0;if(!confirm('Replace current data with backup?'))return;D={st:x.st,bl:x.bl,cfg:{...def,...x.cfg}};save();go('home')}catch(e){alert('Invalid backup file')}};r.readAsText(f)}

render();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'));
