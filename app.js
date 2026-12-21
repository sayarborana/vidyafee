const $=s=>document.querySelector(s);
const def={school:'Vidhyapeeth Senior Secondary School',addr:'Ajmer, Rajasthan',phone:'',pin:'1234',pre:'VSS',types:['Tuition fee','Admission fee','Bus fee','Exam fee','Books','Uniform'],classes:['Nursery','LKG','UKG','1','2','3','4','5','6','7','8','9','10','11','12'],fs:{}};
let D={st:[],bl:[],cfg:{...def}},U=null,unsub=[],busy=0,bt=0;
const save=()=>{},saveCfg=()=>FB.set('meta','cfg',D.cfg),own=()=>!!U&&U.role==='owner',fx=e=>alert('Could not save: '+(e.code||e.message));
const R=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10),dt=d=>d.split('-').reverse().join('-');
const nm=id=>(D.st.find(x=>x.id==id)||{}).name||'Deleted student';
const pend=id=>D.bl.filter(b=>b.sid==id).reduce((s,b)=>s+(b.pay?-b.paid:b.total-b.paid),0);
let pg='home',arg=null,cur={items:[],sid:''},S={e:0,f:today().slice(0,8)+'01',t:today(),fc:''};

const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const pk=()=>'vfpin_'+FB.me().uid,er=m=>{const e=$('#aer');if(e)e.textContent=m};
const AU=h=>{$('#au').style.display=h?'flex':'none';if(h)$('#au').innerHTML='<div class="lb">'+h+'</div>'};
const LG='<img src="icon.svg" width="64" height="64" alt=""><h2>VidyaFee</h2>';
const fe=x=>({'auth/invalid-credential':'Wrong email or password','auth/email-already-in-use':'This email is already registered','auth/weak-password':'Password must be at least 6 characters','auth/invalid-email':'Enter a valid email','auth/network-request-failed':'No internet connection'}[x.code]||x.code||x.message);
function showAuth(m,t){AU({
login:LG+'<p>Login to continue</p><input id="ae" type="email" placeholder="Email"><input id="ap" type="password" placeholder="Password"><button class="p" onclick="doLogin()">Login</button><p id="aer" class="er"></p><a onclick="showAuth(\'reg\')">New here? Create account</a><a onclick="doReset()">Forgot password?</a>',
reg:LG+'<p>Create account</p><select id="ar" onchange="$(\'#ac\').style.display=this.value===\'staff\'?\'\':\'none\'"><option value="owner">I am the school owner (first setup)</option><option value="staff">I am staff</option></select><input id="an" placeholder="Your name"><input id="ae" type="email" placeholder="Email"><input id="ap" type="password" placeholder="Password (6+ characters)"><input id="ac" placeholder="Invite code from owner" style="display:none"><button class="p" onclick="doReg()">Register</button><p id="aer" class="er"></p><a onclick="showAuth(\'login\')">Already have an account? Login</a>',
cpin:LG+'<p>Create a PIN for quick opening on this phone</p><input id="c1" type="password" inputmode="numeric" maxlength="8" placeholder="New PIN (4-8 digits)"><input id="c2" type="password" inputmode="numeric" maxlength="8" placeholder="Confirm PIN"><button class="p" onclick="savePin()">Save PIN & open</button><p id="aer" class="er"></p>',
pend:LG+'<p>'+(t==='blocked'?'Your access is blocked. Contact the owner.':'Waiting for the owner to approve your account.')+'</p><button class="p" onclick="location.reload()">Check again</button><a onclick="logout()">Logout</a>',
msg:LG+'<p>'+E(t)+'</p><button class="p" onclick="location.reload()">Reload</button><a onclick="logout()">Logout</a>'}[m])}
async function doLogin(){const e=$('#ae').value.trim(),p=$('#ap').value;if(!e||!p)return er('Enter email and password');busy=1;try{await FB.signIn(e,p)}catch(x){busy=0;return er(fe(x))}busy=0;boot()}
async function doReset(){const e=$('#ae').value.trim();if(!e)return er('Enter your email first');try{await FB.reset(e);er('Reset link sent to your email')}catch(x){er(fe(x))}}
async function doReg(){const role=$('#ar').value,n=$('#an').value.trim(),e=$('#ae').value.trim(),p=$('#ap').value,c=$('#ac').value.trim().toUpperCase();
if(!n||!e||p.length<6)return er('Fill name, email and a password of 6+ characters');if(role==='staff'&&!c)return er('Enter the invite code from the owner');
busy=1;let u;try{u=(await FB.signUp(e,p)).user}catch(x){busy=0;return er(fe(x))}
try{if(role==='owner'){await FB.batch([['users',u.uid,{role:'owner',status:'active',name:n,email:e}],['meta','init',{owner:u.uid,code:Math.random().toString(36).slice(2,8).toUpperCase()}]]);await FB.set('meta','cfg',{...def})}
else await FB.set('users',u.uid,{role:'staff',status:'pending',name:n,email:e,code:c})}
catch(x){await u.delete().catch(()=>{});busy=0;return er(role==='owner'?'Owner is already registered. Choose Staff.':'Wrong invite code')}
busy=0;boot()}
async function boot(){if(bt)return;bt=1;try{const u=FB.me();if(!u)return showAuth('login');
U=await FB.get('users',u.uid).catch(()=>null);if(!U)return showAuth('msg','This account is not set up. Ask the owner.');
if(U.status!=='active')return showAuth('pend',U.status);
if(!localStorage[pk()])return showAuth('cpin');
if(!sessionStorage.vok){AU(0);$('#lk').style.display='flex';return}start()}finally{bt=0}}
async function unlock(){if(await sha($('#pn').value+FB.me().uid)===localStorage[pk()]){sessionStorage.vok=1;$('#lk').style.display='none';start()}else $('#pe').textContent='Wrong PIN'}
async function savePin(){const a=$('#c1').value,b=$('#c2').value;if(!/^\d{4,8}$/.test(a))return er('PIN must be 4 to 8 digits');if(a!==b)return er('PINs do not match');localStorage[pk()]=await sha(a+FB.me().uid);sessionStorage.vok=1;boot()}
const rr=()=>{if(!U)return;const y=scrollY;render();scrollTo(0,y)};
function start(){AU(0);$('#lk').style.display='none';if(unsub.length)return render();
unsub=[FB.watch('st',l=>{D.st=l.sort((a,b)=>a.id-b.id);rr()}),FB.watch('bl',l=>{D.bl=l.sort((a,b)=>a.id-b.id);rr()}),FB.watchDoc('meta','cfg',c=>{D.cfg={...def,...c};D.cfg.fs=D.cfg.fs||{};if(!c&&own())saveCfg();rr()})];render()}
async function logout(){if(!confirm('Logout from this phone?'))return;const k=FB.me()&&pk();await FB.out();if(k)localStorage.removeItem(k);sessionStorage.clear();location.reload()}
$('#pn').addEventListener('keydown',e=>{if(e.key==='Enter')unlock()});

function go(p,a){pg=p;arg=a;render()}
function render(){if(pg==='rep'&&!own())pg='home';
$('#hs').textContent=D.cfg.school+', '+D.cfg.addr.split(',')[0];
$('#v').innerHTML=({home,all,stu,bil,rc,due,rep,set,hist,more})[pg](arg);
const nav={rc:'bil',hist:'stu',all:'home',rep:'more',set:'more'}[pg]||pg;
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===nav));
if(pg==='bil')af();if(pg==='set'&&own())loadStaff();scrollTo(0,0)}

const rowB=b=>`<div class="r" onclick="go('rc',${b.id})"><span>${E(b.no)}<small>${E(nm(b.sid))} · ${dt(b.date)}</small></span><b>${R(b.paid)}</b></div>`;

function home(){const t=today(),m=t.slice(0,7),sm=f=>D.bl.filter(f).reduce((s,b)=>s+b.paid,0),tp=D.st.reduce((s,x)=>s+Math.max(0,pend(x.id)),0);
return `<div class="g2"><div class="m"><small>Today</small><b>${R(sm(b=>b.date===t))}</b></div><div class="m"><small>This month</small><b>${R(sm(b=>b.date.startsWith(m)))}</b></div><div class="m"><small>Pending fees</small><b style="color:var(--r)">${R(tp)}</b></div><div class="m"><small>Students</small><b>${D.st.length}</b></div></div>
<div class="hd"><h3>Recent bills</h3><a onclick="go('all')">All bills ›</a></div>${D.bl.length?D.bl.slice(-5).reverse().map(rowB).join(''):'<p class="em">No bills yet. Tap New bill.</p>'}`}
function bl(q){q=(q||'').toLowerCase();const l=D.bl.slice().reverse().filter(b=>(b.no+nm(b.sid)).toLowerCase().includes(q));return l.length?l.map(rowB).join(''):'<p class="em">No bills found.</p>'}
function fa(v){$('#al').innerHTML=bl(v)}
function all(){return `<div class="hd" style="margin-top:0"><h3>All bills (${D.bl.length})</h3><a onclick="go('home')">‹ Home</a></div><input placeholder="Search by student name or receipt no." oninput="fa(this.value)"><div id="al">${bl()}</div>`}

function stuList(q){q=(q||'').toLowerCase();const l=D.st.filter(x=>(x.name+x.father+x.mobile).toLowerCase().includes(q));
return l.length?l.map(x=>{const p=pend(x.id);return `<div class="card"><div class="top"><div class="av">${E(x.name.charAt(0).toUpperCase())}</div><div class="si"><b>${E(x.name)}</b>${p>0?`<span class="bd">Due ${R(p)}</span>`:''}<small>Class ${E(x.cls)}${x.sec?'-'+E(x.sec):''}${x.father?' · '+E(x.father):''}${x.mobile?' · '+E(x.mobile):''}</small></div></div><div class="acts3"><button onclick="go('hist',${x.id})">History</button><button onclick="S.e=${x.id};go('stu')">Edit</button>${own()?`<button class="d" onclick="delS(${x.id})">Delete</button>`:''}</div></div>`}).join(''):'<p class="em">No students found.</p>'}
function fl(v){$('#sl').innerHTML=stuList(v)}
function stu(){const e=S.e?D.st.find(x=>x.id==S.e)||{}:{};
return `<input placeholder="Search student by name or mobile" oninput="fl(this.value)">
<details class="card" ${S.e?'open':''}><summary>${S.e?'Edit student':'Add new student'}</summary><input id="n" placeholder="Student name" value="${E(e.name)}"><div class="two"><select id="c">${D.cfg.classes.map(c=>`<option ${c==e.cls?'selected':''}>${E(c)}</option>`).join('')}</select><input id="s" placeholder="Section" value="${E(e.sec)}"></div><input id="f" placeholder="Father's name" value="${E(e.father)}"><input id="mo" type="tel" maxlength="10" placeholder="Mobile number" value="${E(e.mobile)}"><button class="p" onclick="saveS()">${S.e?'Update student':'Save student'}</button></details>
<div class="hd" style="margin-top:4px"><h3>Students (${D.st.length})</h3></div><div id="sl">${stuList()}</div>`}
function saveS(){const n=$('#n').value.trim();if(!n)return alert('Enter student name');
const o={name:n,cls:$('#c').value,sec:$('#s').value.trim(),father:$('#f').value.trim(),mobile:$('#mo').value.trim()};
const id=S.e||Date.now();FB.set('st',id,{id,...o}).catch(fx);S.e=0;go('stu')}
function delS(id){if(confirm('Delete this student? Old bills will stay.')){FB.del('st',id).catch(fx)}}
function hist(id){const s=D.st.find(x=>x.id==id);if(!s)return '<p class="em">Student not found.</p>';const l=D.bl.filter(b=>b.sid==id).reverse();
return `<div class="bar"><button class="ib" onclick="go('stu')">←</button><b>${E(s.name)} · Class ${E(s.cls)}</b></div><div class="g2"><div class="m"><small>Total paid</small><b>${R(l.reduce((t,b)=>t+b.paid,0))}</b></div><div class="m"><small>Pending</small><b style="color:var(--r)">${R(Math.max(0,pend(id)))}</b></div></div><div class="hd"><h3>Bills</h3></div>${l.length?l.map(rowB).join(''):'<p class="em">No bills yet.</p>'}`}

function qadd(){const n=$('#qn').value.trim();if(!n)return alert('Enter student name');const id=Date.now();FB.set('st',id,{id,name:n,cls:$('#qc').value,sec:'',father:$('#qf').value.trim(),mobile:$('#qm').value.trim()}).catch(fx);go('bil')}
function bil(){if(!D.st.length)return `<div class="card"><h3>Add first student</h3><p style="color:var(--m);margin:4px 0 10px">No student yet. Add one to start the bill.</p><input id="qn" placeholder="Student name"><select id="qc">${D.cfg.classes.map(c=>`<option>${E(c)}</option>`).join('')}</select><input id="qf" placeholder="Father's name"><input id="qm" type="tel" maxlength="10" placeholder="Mobile number"><button class="p" onclick="qadd()">Save & start bill</button></div>`;
if(!D.st.find(x=>x.id==cur.sid))cur.sid='';const s=D.st.find(x=>x.id==cur.sid);
return `<div class="card"><label>Student</label><select onchange="cur.sid=this.value;go('bil')"><option value="">Select student</option>${D.st.map(x=>`<option value="${x.id}" ${x.id==cur.sid?'selected':''}>${E(x.name)} (${E(x.cls)}${x.sec?'-'+E(x.sec):''})</option>`).join('')}</select>
${s&&pend(s.id)>0?`<p style="margin:0 0 8px;color:var(--r);font-size:13px">Pending due: ${R(pend(s.id))}</p>`:''}<button class="lk" onclick="go('stu')">+ New student</button>
<div class="two"><div><label>Fee type</label><select id="ty" onchange="af()">${D.cfg.types.map(t=>`<option>${E(t)}</option>`).join('')}</select></div><div><label>Amount (₹)</label><input id="am" type="number" inputmode="numeric" placeholder="0"></div></div>
<button class="g" style="width:100%" onclick="addI()">+ Add fee</button><button class="lk" onclick="addAll()">Add all class fees</button>
${cur.items.map((i,k)=>`<div class="r"><span>${E(i.t)}</span><span>${R(i.a)} <button class="d" style="padding:2px 8px;margin:0" onclick="cur.items.splice(${k},1);go('bil')">✕</button></span></div>`).join('')}
<div class="two"><div><label>Discount (₹)</label><input type="number" inputmode="numeric" placeholder="0" value="${cur.d||''}" oninput="cur.d=+this.value||0;sum()"></div><div><label>Paid now (₹)</label><input type="number" inputmode="numeric" placeholder="Blank = full" value="${cur.p??''}" oninput="cur.p=this.value;sum()"></div></div>
<label>Payment mode</label><select onchange="cur.mode=this.value">${['Cash','UPI','Cheque'].map(m=>`<option ${m==cur.mode?'selected':''}>${m}</option>`).join('')}</select>
<div class="sm" id="sm"></div><button class="p" onclick="saveB()">Save & make receipt</button></div>`}
function addAll(){const s=D.st.find(x=>x.id==cur.sid);if(!s)return alert('Select a student first');const f=(D.cfg.fs||{})[s.cls]||{},k=D.cfg.types.filter(t=>f[t]>0);if(!k.length)return alert('First set fees for class '+s.cls+' in Settings > Fees by class');k.forEach(t=>{if(!cur.items.some(i=>i.t===t))cur.items.push({t,a:f[t]})});go('bil')}
function af(){const s=D.st.find(x=>x.id==cur.sid),t=$('#ty'),a=$('#am');if(!s||!t||!a)return;const f=((D.cfg.fs||{})[s.cls]||{})[t.value];a.value=f||''}
function calc(){const tot=cur.items.reduce((s,i)=>s+i.a,0),net=Math.max(0,tot-(cur.d||0)),paid=(cur.p===undefined||cur.p==='')?net:+cur.p;return{tot,net,paid}}
function sum(){const c=calc(),e=$('#sm');if(e)e.innerHTML=`Total ${R(c.tot)}<br>After discount <b>${R(c.net)}</b><br>Paid ${R(c.paid)} · Due ${R(c.net-c.paid)}`}
function addI(){if(!cur.sid)return alert('Select a student first');const a=+$('#am').value;if(!(a>0))return alert('Enter amount');cur.items.push({t:$('#ty').value,a});go('bil')}
async function nextNo(){const n=await FB.next();return D.cfg.pre+'/'+new Date().getFullYear()+'/'+String(n).padStart(3,'0')}
async function saveB(){if(!cur.sid)return alert('Select a student first');const pa=+(($('#am')||{}).value);if(pa>0&&!cur.items.length)cur.items.push({t:$('#ty').value,a:pa});
if(!cur.items.length)return alert('Add at least one fee');const c=calc();if(c.paid<0||c.paid>c.net)return alert('Paid amount is not valid');
const id=Date.now();let b;try{b={id,no:await nextNo(),date:today(),sid:cur.sid,items:cur.items,disc:cur.d||0,total:c.net,paid:c.paid,mode:cur.mode||'Cash',by:U.name};await FB.set('bl',id,b)}catch(x){return fx(x)}
if(!D.bl.find(x=>x.id==id))D.bl.push(b);cur={items:[],sid:''};go('rc',id)}

function rc(id){const b=D.bl.find(x=>x.id==id);if(!b)return '<p class="em">Receipt not found.</p>';
const s=D.st.find(x=>x.id==b.sid)||{name:'Deleted student'},c=D.cfg,due=b.pay?0:b.total-b.paid;
return `<div class="bar"><button class="ib" onclick="go('home')" aria-label="Back">←</button><b>Receipt</b><div class="mw"><button class="ib" onclick="$('#mn').classList.toggle('show')" aria-label="Menu">⋮</button><div class="mn" id="mn"><button onclick="sh(${b.id})">Share</button>${own()?`<button class="d" onclick="delB(${b.id})">Delete bill</button>`:''}</div></div></div>
<div id="rc"><h2>${E(c.school)}</h2><div class="c">${E(c.addr)}${c.phone?' · '+E(c.phone):''}<br>Fee receipt</div>
<table><tr><td>Receipt no.</td><td>${E(b.no)}</td></tr><tr><td>Date</td><td>${dt(b.date)}</td></tr><tr><td>Student</td><td>${E(s.name)}</td></tr><tr><td>Class</td><td>${E(s.cls)}${s.sec?'-'+E(s.sec):''}</td></tr>
${b.items.map(i=>`<tr><td>${E(i.t)}</td><td>${R(i.a)}</td></tr>`).join('')}${b.disc?`<tr><td>Discount</td><td>-${R(b.disc)}</td></tr>`:''}
${b.by?`<tr><td>Billed by</td><td>${E(b.by)}</td></tr>`:''}<tr class="tt"><td>Paid (${E(b.mode)})</td><td>${R(b.paid)}</td></tr>${due?`<tr><td>Balance due</td><td style="color:var(--r)">${R(due)}</td></tr>`:''}</table></div>
<div class="two"><button class="p" onclick="print()">Print</button><button class="wa" onclick="wa(${b.id})">WhatsApp</button></div>`}
function tx(b){const s=D.st.find(x=>x.id==b.sid)||{};return `${D.cfg.school}\nReceipt ${b.no} (${dt(b.date)})\nStudent: ${s.name||''}\nPaid: ${R(b.paid)} (${b.mode})${!b.pay&&b.total-b.paid>0?'\nBalance due: '+R(b.total-b.paid):''}\nThank you.`}
function wa(id){const b=D.bl.find(x=>x.id==id),s=D.st.find(x=>x.id==b.sid)||{},m=String(s.mobile||'').replace(/\D/g,'');open('https://wa.me/'+(m.length===10?'91'+m:m)+'?text='+encodeURIComponent(tx(b)),'_blank')}
function sh(id){const b=D.bl.find(x=>x.id==id);if(navigator.share)navigator.share({title:'Fee receipt '+b.no,text:tx(b)}).catch(()=>{});else wa(id)}
function delB(id){if(confirm('Delete this bill? This cannot be undone.')){FB.del('bl',id).catch(fx);go('home')}}

function due(){const l=D.st.filter(x=>pend(x.id)>0),t=l.reduce((s,x)=>s+pend(x.id),0);
return `<div class="m" style="margin-bottom:10px"><small>Total pending (${l.length} students)</small><b style="color:var(--r)">${R(t)}</b></div>`+(l.length?l.map(x=>`<div class="card"><div class="top"><div class="av">${E(x.name.charAt(0).toUpperCase())}</div><div class="si" style="flex:1"><b>${E(x.name)}</b><small>Class ${E(x.cls)}${x.mobile?' · '+E(x.mobile):''}</small></div><b style="color:var(--r);font-size:16px">${R(pend(x.id))}</b></div><div class="acts3" style="grid-template-columns:1fr 1fr"><button onclick="go('hist',${x.id})">History</button><button class="g" onclick="collect(${x.id})">Collect</button></div></div>`).join(''):'<p class="em">No pending fees. 🎉</p>')}
async function collect(id){const p=pend(id),a=+prompt('Amount received (max '+p+')');if(!(a>0)||a>p)return alert('Enter a valid amount');
const bid=Date.now();let b;try{b={id:bid,no:await nextNo(),date:today(),sid:id,items:[{t:'Previous due payment',a}],disc:0,total:a,paid:a,mode:'Cash',pay:true,by:U.name};await FB.set('bl',bid,b)}catch(x){return fx(x)}
if(!D.bl.find(x=>x.id==bid))D.bl.push(b);go('rc',bid)}

function more(){return `<div class="hd" style="margin-top:0"><h3>More</h3></div><div class="card" style="padding:4px">${own()?`<div class="r mi" style="border:0;box-shadow:none" onclick="go('rep')"><span>Reports</span><b>›</b></div>`:''}<div class="r mi" style="border:0;box-shadow:none;margin:0" onclick="go('set')"><span>Settings</span><b>›</b></div></div>`}
function rep(){const l=D.bl.filter(b=>b.date>=S.f&&b.date<=S.t),by=k=>l.reduce((o,b)=>{const x=k(b);o[x]=(o[x]||0)+b.paid;return o},{});
const row=o=>Object.entries(o).map(([k,v])=>`<div class="r"><span>${E(k)}</span><b>${R(v)}</b></div>`).join('')||'<p class="em">No data</p>';
return `<div class="two"><div><label>From</label><input type="date" value="${S.f}" onchange="S.f=this.value;go('rep')"></div><div><label>To</label><input type="date" value="${S.t}" onchange="S.t=this.value;go('rep')"></div></div>
<div class="m"><small>Total collected</small><b>${R(l.reduce((s,b)=>s+b.paid,0))}</b></div>
<div class="hd"><h3>By payment mode</h3></div>${row(by(b=>b.mode))}<div class="hd"><h3>By class</h3></div>${row(by(b=>'Class '+((D.st.find(x=>x.id==b.sid)||{}).cls||'?')))}<div class="hd"><h3>Bills (${l.length})</h3></div>${l.slice().reverse().map(rowB).join('')}`}

function setOwner(){const c=D.cfg,cl=S.fc&&c.classes.includes(S.fc)?S.fc:c.classes[0];S.fc=cl;
return `<div class="card"><h3 style="margin-bottom:10px">School details</h3><label>School name</label><input id="a1" value="${E(c.school)}"><label>Address</label><input id="a2" value="${E(c.addr)}"><div class="two"><div><label>Phone (on receipt)</label><input id="a3" type="tel" value="${E(c.phone)}"></div><div><label>Receipt prefix</label><input id="a4" value="${E(c.pre)}"></div></div><button class="p" onclick="saveC()">Save details</button></div>
<details class="card"><summary>Fee types & classes</summary><label>Fee types (comma separated)</label><textarea id="a6" rows="2">${E(c.types.join(', '))}</textarea><label>Classes (comma separated)</label><textarea id="a7" rows="2">${E(c.classes.join(', '))}</textarea><button class="p" onclick="saveL()">Save lists</button></details>
<div class="card"><h3 style="margin-bottom:4px">Fees by class</h3><p style="margin:0 0 8px;color:var(--m);font-size:12.5px">Pick a class, set each fee. In New bill the amount fills in automatically.</p><label>Class</label><select onchange="S.fc=this.value;go('set')">${c.classes.map(x=>`<option ${x==cl?'selected':''}>${E(x)}</option>`).join('')}</select>
${c.types.map((t,i)=>`<div class="fr"><span>${E(t)}</span><input id="f${i}" type="number" inputmode="numeric" placeholder="₹" value="${(c.fs[cl]||{})[t]||''}"></div>`).join('')}<button class="p" onclick="saveF()">Save fees for class ${E(cl)}</button></div>
<details class="card"><summary>Backup</summary><div class="two"><button onclick="bk()">Download backup</button><button onclick="$('#fi').click()">Restore backup</button></div><input id="fi" type="file" accept=".json" hidden onchange="rs(this.files[0])"></details>`}
function set(){const o=own();return (o?setOwner():'')+(o?'<div class="card"><h3>Staff access</h3><p id="ic" style="color:var(--m);margin:4px 0 8px">Loading…</p><div id="stf"></div></div>':'')+
'<details class="card"><summary>Change PIN</summary><input id="p0" type="password" inputmode="numeric" placeholder="Current PIN"><input id="p1" type="password" inputmode="numeric" placeholder="New PIN (4-8 digits)"><input id="p2" type="password" inputmode="numeric" placeholder="Confirm new PIN"><button class="p" onclick="chPin()">Update PIN</button></details>'+
`<div class="card"><h3>Account</h3><p style="color:var(--m);margin:4px 0 10px">${E(U.name)} · ${E(U.email)} · ${o?'Owner':'Staff'}</p><button class="d" style="width:100%" onclick="logout()">Logout</button></div>`}
async function loadStaff(){const i=await FB.get('meta','init').catch(()=>null),l=await FB.staff().catch(()=>[]),e=$('#stf');if(!e)return;$('#ic').innerHTML='Invite code: <b>'+E(i&&i.code)+'</b><br><small>Give this code to staff so they can register.</small>';
e.innerHTML=l.length?l.map(s=>`<div class="r"><span>${E(s.name)}<small>${E(s.email)} · ${E(s.status)}</small></span><span class="acts">${s.status==='active'?`<button class="d" onclick="stf('${s.uid}','blocked')">Block</button>`:`<button class="g" onclick="stf('${s.uid}','active')">${s.status==='pending'?'Approve':'Unblock'}</button>`}<button class="d" onclick="stf('${s.uid}','del')">Remove</button></span></div>`).join(''):'<p class="em" style="padding:8px">No staff yet.</p>'}
async function stf(uid,a){if(a==='del'){if(!confirm('Remove this staff account?'))return;await FB.del('users',uid).catch(fx)}else await FB.upd('users',uid,{status:a}).catch(fx);loadStaff()}
const LS=v=>v.split(',').map(x=>x.trim()).filter(Boolean);
function saveC(){Object.assign(D.cfg,{school:$('#a1').value.trim()||def.school,addr:$('#a2').value.trim(),phone:$('#a3').value.trim(),pre:$('#a4').value.trim()||'VSS'});saveCfg();alert('Saved');go('set')}
function saveL(){const t=LS($('#a6').value),c=LS($('#a7').value);if(t.length)D.cfg.types=t;if(c.length)D.cfg.classes=c;saveCfg();alert('Saved');go('set')}
function saveF(){const cl=S.fc,o={};D.cfg.types.forEach((t,i)=>{const v=+$('#f'+i).value;if(v>0)o[t]=v});D.cfg.fs[cl]=o;saveCfg();alert('Fees saved for class '+cl);go('set')}
async function chPin(){const a=$('#p0').value,b=$('#p1').value,c=$('#p2').value,k=pk();if(await sha(a+FB.me().uid)!==localStorage[k])return alert('Current PIN is wrong');if(!/^\d{4,8}$/.test(b))return alert('New PIN must be 4 to 8 digits');if(b!==c)return alert('New PIN and confirm PIN do not match');localStorage[k]=await sha(b+FB.me().uid);alert('PIN changed');go('set')}
function bk(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='vidyafee-backup-'+today()+'.json';a.click()}
function rs(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!Array.isArray(x.st)||!Array.isArray(x.bl))throw 0;if(!confirm('Replace current data with backup?'))return;x.st.forEach(q=>FB.set('st',q.id,q));x.bl.forEach(q=>FB.set('bl',q.id,q));D.cfg={...def,...x.cfg};D.cfg.fs=D.cfg.fs||{};saveCfg();go('home')}catch(e){alert('Invalid backup file')}};r.readAsText(f)}

function init(){FB.onAuth(()=>{if(!busy)boot()})}
if(window.FB)init();else addEventListener('fbready',init);
setTimeout(()=>{if(!window.FB)showAuth('msg','Could not connect. Check your internet and reload.')},10000);
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'));
