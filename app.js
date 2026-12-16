const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const mins=s=>{const[a,b]=(s||'0:0').split(':');return +a*60+ +b},money=n=>'$ '+Number(n).toLocaleString('es-UY',{minimumFractionDigits:2,maximumFractionDigits:2}),hh=n=>(Math.round(n*100)/100).toString().replace('.',',');
let db=null,canEdit=false,S={staff:{},auth:{},marks:{}},V={v:'home'},T={s:'home',v:''},tab=TAB,stream=null;
const t0=new Date();let cy=t0.getFullYear(),cm=t0.getMonth();
function win(st,d){const[y,m,dd]=d.split('-').map(Number),b=new Date(y,m-1,dd).getTime(),s=mins(st.start),e0=mins(st.end),e=e0<=s?e0+1440:e0;return{S:b+s*6e4,E:b+e*6e4}}
const sched=st=>{const w=win(st,'2000-01-01');return(w.E-w.S)/36e5};
const isRest=(st,d)=>(st.rest||[]).includes(new Date(d+'T12:00').getDay());
function stat(st,d){const m=S.marks[st.id+'_'+d];if(m)return m.late&&!m.dec&&!m.extra?'y':'g';if(isRest(st,d)||d<(st.since||'0'))return'';const w=win(st,d),n=Date.now();return(d<ds(new Date())||n>w.E+6e5)?'r':''}
function hrs(st,m){if(!m.out)return{n:0,x:0};const w=win(st,m.date);if(m.extra)return{n:0,x:(m.out-m.in)/36e5};const n=Math.max(0,(Math.min(m.out,w.E)-Math.max(m.in,w.S))/36e5);return{n,x:m.late&&m.dec==='a'?Math.max(0,(m.out-w.E)/36e5):0}}
function liq(st,y,mo){let N=0,X=0,sh=0,fal=0;const last=new Date(y,mo+1,0).getDate(),sc=sched(st);
 for(let d=1;d<=last;d++){const k=y+'-'+pad(mo+1)+'-'+pad(d),m=S.marks[st.id+'_'+k],r=isRest(st,k);
  if(m&&m.out){const h=hrs(st,m);N+=h.n;X+=h.x}
  if(!r&&k>=(st.since||'0')){sh+=sc;if(!m&&stat(st,k)==='r')fal++}}
 const rate=+st.rate||0,xr=+st.xrate||0,hab=sh*rate,ext=X*xr,des=fal*sc*rate,tot=hab+ext-des;
 return{N,X,sh,fal,sc,rate,xr,hab,ext,des,tot,liq:Math.ceil(tot-1e-9),last}}
function cal(fn,au){const f=new Date(cy,cm,1),n=new Date(cy,cm+1,0).getDate();
 let h=`<div class="cn"><button data-n="-12">«</button><button data-n="-1">‹</button><b>${MES[cm]} ${cy}</b><button data-n="1">›</button><button data-n="12">»</button></div><div class="cg">`+['L','M','M','J','V','S','D'].map(x=>`<i>${x}</i>`).join('');
 for(let i=0;i<(f.getDay()+6)%7;i++)h+='<span></span>';
 for(let d=1;d<=n;d++){const k=cy+'-'+pad(cm+1)+'-'+pad(d);h+=`<button class="c ${fn(k)} ${au&&au(k)?'a':''}" data-d="${k}">${d}</button>`}
 return h+'</div>'}
const list=()=>Object.values(S.staff).sort((a,b)=>(a.name+a.last).localeCompare(b.name+b.last));
const tm=ms=>{const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())};
function decBox(st,d){const m=S.marks[st.id+'_'+d];if(!m)return'';return`<div class="card"><b>${esc(st.name)} ${esc(st.last)}</b> · ${d}<br>Entrada ${tm(m.in)} · Salida ${m.out?tm(m.out):'—'}${m.extra?' (extra autorizado)':''}${m.late&&!m.dec&&!m.extra?`<div class="row"><button class="p" data-a="dec" data-v="a" data-id="${esc(st.id)}" data-d="${d}">Aceptar</button><button data-a="dec" data-v="r" data-id="${esc(st.id)}" data-d="${d}">Rechazar</button></div>`:(m.dec?`<br>${m.dec==='a'?'Aceptado':'Rechazado'}`:'')}</div>`}
function editBox(st,d){const m=S.marks[st.id+'_'+d];return`<div class="card"><b>Cargar / corregir marcada</b><div class="row"><div><div class="mu">Entrada</div><input type="time" id="ei" value="${m?tm(m.in):st.start}"></div><div><div class="mu">Salida</div><input type="time" id="eo" value="${m&&m.out?tm(m.out):st.end}"></div></div><div class="row"><button class="p" data-a="msave" data-id="${esc(st.id)}" data-d="${d}">Guardar marcada</button>${m?`<button class="d" data-a="mdel" data-id="${esc(st.id)}" data-d="${d}">Borrar marcada</button>`:''}</div></div>`}
function login(){$('#app').innerHTML='<div class="tb"><h2>PAH! QUE RICO</h2><div style="width:280px"><input id="em" type="email" placeholder="Correo"><br><br><input id="pw" type="password" placeholder="Contraseña"><div class="row"><button class="p" data-a="li">Entrar</button></div><div class="bad" id="le"></div></div></div>'}
function render(){
 if(tab)return tablet();if(!canEdit)return login();
 const l=list().map(s=>`<button class="fi" data-a="st" data-id="${esc(s.id)}">${esc(s.name)} ${esc(s.last)} <span class="mu">#${esc(s.num)}</span></button>`).join('')||'<span class="mu">Sin funcionarios</span>';
 let m='';const st=S.staff[V.sid];
 if(V.v==='add')m=`<div class="box"><h3>Nuevo funcionario</h3><label>Nombre</label><input id="fn"><label>Apellido</label><input id="fl"><label>Número de funcionario</label><input id="fu" inputmode="numeric"><div class="row"><button class="p" data-a="save">Guardar</button><button data-a="back">Atrás</button></div><div class="bad" id="er"></div></div>`;
 else if(V.v==='st'&&st){const au=k=>S.auth[st.id+'_'+k];
  m=`<div class="box"><h3>${esc(st.name)} ${esc(st.last)}</h3><div>Número de funcionario: <b>${esc(st.num)}</b></div><div class="mu">Link para la tablet (abrir en Chrome e instalar):<br><b style="word-break:break-all">${esc(new URL('reloj.html',location.href).href)}</b></div></div>${cal(k=>stat(st,k),au)}
  ${V.day?`<div class="card"><b>${V.day}</b> <div class="row"><button class="p" data-a="aut">${au(V.day)?'Quitar autorización de extras':'Autorizar extras'}</button><button data-a="cerr">Cerrar</button></div>${decBox(st,V.day)}${editBox(st,V.day)}</div>`:''}
  <div class="box"><label>Horario de trabajo (marca 10 min antes y 10 min después)</label><div class="row"><input type="time" data-f="start" value="${st.start}"><input type="time" data-f="end" value="${st.end}"></div>
  <label>Días de descanso</label><div class="row" style="flex-wrap:wrap">${DIAS.map((x,i)=>`<label style="margin:0"><input type="checkbox" style="width:auto" data-f="rest" data-w="${i}" ${(st.rest||[]).includes(i)?'checked':''}> ${x}</label>`).join(' ')}</div>
  <div class="row"><button class="d" data-a="del">Eliminar</button><button data-a="back">Atrás</button></div></div>`}
 else if(V.v==='hist'){
  m=`<div class="row" style="max-width:460px;margin:auto"><button data-a="back">Atrás</button><select data-f="sel"><option value="">Elegir funcionario</option>${list().map(x=>`<option value="${esc(x.id)}" ${x.id===V.sel?'selected':''}>${esc(x.name)} ${esc(x.last)}</option>`).join('')}</select><button class="p" data-a="ent">Entrar</button></div>
  ${cal(k=>{const r=list().map(x=>stat(x,k));return r.includes('r')?'r':r.includes('y')?'y':r.includes('g')?'g':''})}
  ${V.day?`<div class="card"><b>${V.day}</b><button style="float:right" data-a="cerr">Atrás</button>${list().map(x=>`<div class="row"><span class="sw ${stat(x,V.day)||''}" style="${stat(x,V.day)?'':'background:var(--bd)'}"></span>${esc(x.name)} ${esc(x.last)}</div>${decBox(x,V.day)}`).join('')}</div>`:''}`}
 else if(V.v==='liq'&&st){const L=liq(st,cy,cm);
  m=`<div class="row" style="max-width:460px;margin:auto"><button data-a="hist">Atrás</button><b>${esc(st.name)} ${esc(st.last)}</b></div>
  <div class="box"><div class="row"><div><label>Valor hora ($)</label><input type="number" step="any" data-f="rate" value="${st.rate||''}"></div><div><label>Valor hora extra ($)</label><input type="number" step="any" data-f="xrate" value="${st.xrate||''}"></div></div></div>
  ${cal(k=>stat(st,k))}${V.day?decBox(st,V.day)+editBox(st,V.day)+`<div style="text-align:center"><button data-a="cerr">Atrás</button></div>`:''}
  <div class="card"><div>Días trabajados: <b>${Object.values(S.marks).filter(x=>x.sid===st.id&&x.out&&x.date.startsWith(cy+'-'+pad(cm+1))).length}</b> · Faltas: <b>${L.fal}</b></div><div>Horas trabajadas: <b>${hh(L.N)}</b> · Horas extras: <b>${hh(L.X)}</b></div><div>Horas normales: ${money(L.hab)} · Extras: ${money(L.ext)} · Faltas: −${money(L.des)}</div><h3>Total a cobrar: ${money(L.liq)}</h3></div>
  <div style="text-align:right;max-width:460px;margin:auto"><button class="p" data-a="print">Imprimir</button></div>`}
 $('#app').innerHTML=`<header><b>PAH! QUE RICO · Reloj</b><span><button data-a="lo">Salir</button> <button data-a="hist">Historial</button></span></header><div class="ly"><aside><div class="ah"><b>Funcionarios</b><button class="p" data-a="add">+</button></div>${l}</aside><main>${m}</main></div>`}
function recibo(){const st=S.staff[V.sel],L=liq(st,cy,cm),p=`01/${pad(cm+1)}/${cy} al ${L.last}/${pad(cm+1)}/${cy}`;
 return`<div class="rc"><h2 style="margin:0">Pah! Que Rico</h2><div>Propietario: Santiago Escobal</div><h3>RECIBO DE SUELDO</h3><div>Período: ${p}</div><div>Funcionario: <b>${esc(st.name)} ${esc(st.last)}</b> · Nº ${esc(st.num)}</div><div>Valor hora: ${money(L.rate)} · Valor hora extra: ${money(L.xr)}</div>
 <table style="margin-top:10px"><tr><th>Concepto</th><th>Cantidad</th><th>Importe</th></tr><tr><td>Horas normales</td><td>${hh(L.sh)} h</td><td>${money(L.hab)}</td></tr><tr><td>Horas extras</td><td>${hh(L.X)} h</td><td>${money(L.ext)}</td></tr><tr><td>Descuento por faltas</td><td>${L.fal} día(s)</td><td>−${money(L.des)}</td></tr><tr><th colspan="2">TOTAL LÍQUIDO A COBRAR</th><th>${money(L.liq)}</th></tr></table><br><br><div>Firma: ____________________</div></div>`}
function tablet(){const a=$('#app');
 if(T.s==='home')a.innerHTML=`<div class="tb"><h2>PAH! QUE RICO</h2><button class="p big" data-a="t1">MARCAR</button></div>`;
 else if(T.s==='opt')a.innerHTML=`<div class="tb"><button class="p big" data-a="t2">Ingresar número</button><button class="big" data-a="t3">Escanear</button><button data-a="t0">Atrás</button></div>`;
 else if(T.s==='num')a.innerHTML=`<div class="tb"><div class="num">${'•'.repeat(T.v.length)||'&nbsp;'}</div><div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button data-k="x">⌫</button><button data-k="0">0</button><button class="p" data-k="ok">OK</button></div><button data-a="t0">Atrás</button></div>`;
 else if(T.s==='scan')a.innerHTML=`<div class="tb"><video id="vid" playsinline muted style="width:min(90vw,520px);border-radius:12px;display:none;transform:scaleX(-1)"></video><div class="mu" id="sm">Abriendo cámara…</div><label class="big" style="background:var(--ac);color:#fff;border-radius:8px;cursor:pointer">Sacar foto al código<input id="cam" type="file" accept="image/*" capture="user" hidden></label><button data-a="t0">Atrás</button></div>`;
 else if(T.s==='ok')a.innerHTML=`<div class="tb"><div class="tick">✔</div><h2>${esc(T.v)}</h2></div>`;
 else a.innerHTML=`<div class="tb"><div class="bad">${esc(T.v)}</div></div>`}
function res(r){const m={bad:'El número está mal',no:'No puede marcar',x2:'No se pudo leer el código, intente de nuevo'};if(r==='in'||r==='out'){T={s:'ok',v:r==='in'?'Entrada registrada':'Salida registrada'}}else T={s:'err',v:m[r]||'Error, intente de nuevo'};tablet();setTimeout(()=>{T={s:'home',v:''};tablet()},2500)}
async function marcar(num){const st=list().find(x=>x.num===String(num).trim());if(!st)return'bad';
 const now=Date.now(),td=ds(new Date()),yd=ds(new Date(now-864e5));
 const open=Object.values(S.marks).find(m=>m.sid===st.id&&m.in&&!m.out&&now-m.in<20*36e5);
 if(open){const w=win(st,open.date),au=!!S.auth[st.id+'_'+open.date];await db.doc('marks/'+st.id+'_'+open.date).update({out:now,late:!au&&now>w.E+6e5&&!open.extra});return'out'}
 for(const d of[td,yd]){const id=st.id+'_'+d;if(S.marks[id])continue;const au=!!S.auth[id],w=win(st,d),inw=!isRest(st,d)&&now>=w.S-6e5&&now<=w.E+6e5;
  if((au&&d===td)||inw){await db.doc('marks/'+id).set({sid:st.id,date:d,in:now,extra:au&&!inw});return'in'}}
 return'no'}
async function decImg(f){const bm=await createImageBitmap(f);if('BarcodeDetector'in window){try{const r=await new BarcodeDetector().detect(bm);if(r.length)return r[0].rawValue}catch(e){}}
 if(window.jsQR){const c=document.createElement('canvas'),k=Math.min(1,1400/Math.max(bm.width,bm.height));c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);const x=c.getContext('2d');x.drawImage(bm,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),q=jsQR(d.data,d.width,d.height);if(q)return q.data}return null}
async function scan(){T={s:'scan',v:''};tablet();const v=$('#vid'),sm=$('#sm');
 try{if(!navigator.mediaDevices)throw 0;
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});
  if(T.s!=='scan'){stopc();return}
  v.style.display='';sm.textContent='Muestre el código frente a la cámara';v.srcObject=stream;await v.play();
  const bd='BarcodeDetector'in window?new BarcodeDetector():null,cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  while(T.s==='scan'){let val=null;
   if(bd){const c=await bd.detect(v).catch(()=>[]);if(c.length)val=c[0].rawValue}
   else if(window.jsQR&&v.videoWidth){cv.width=v.videoWidth;cv.height=v.videoHeight;cx.drawImage(v,0,0);const d=cx.getImageData(0,0,cv.width,cv.height),q=jsQR(d.data,d.width,d.height);if(q)val=q.data}
   if(val){stopc();res(await marcar(val));return}
   await new Promise(r=>setTimeout(r,250))}}
 catch(e){stopc();const s=$('#sm');if(T.s==='scan'&&s)s.textContent='No se pudo abrir la cámara. Toque el botón y saque una foto al código.'}}
function stopc(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
const A={
 add(){V={v:'add'}},back(){V={v:'home'}},hist(){V={v:'hist',sel:V.sel||V.sid}},cerr(){V.day=null},
 st(e){V={v:'st',sid:e.id}},
 ent(){if(V.sel){V.v='liq';V.sid=V.sel;V.day=null}},
 async save(){const n=$('#fn').value.trim(),l=$('#fl').value.trim(),u=$('#fu').value.trim();if(!n||!l||!u){$('#er').textContent='Complete todos los datos';return}if(list().some(x=>x.num===u)){$('#er').textContent='Ese número ya existe';return}
  const id='f'+u.replace(/\W/g,'');await db.doc('staff/'+id).set({id,name:n,last:l,num:u,start:'18:00',end:'00:00',rest:[],rate:0,xrate:0,since:ds(new Date())});V={v:'st',sid:id}},
 async aut(){const id=V.sid+'_'+V.day;S.auth[id]?await db.doc('auth/'+id).delete():await db.doc('auth/'+id).set({sid:V.sid,date:V.day});V.day=null},
 async del(){await db.doc('staff/'+V.sid).delete();V={v:'home'}},
 async dec(e){await db.doc('marks/'+e.id+'_'+e.d).update({dec:e.v})},
 lo(){auth.signOut()},async li(){try{await auth.signInWithEmailAndPassword($('#em').value,$('#pw').value)}catch(e){$('#le').textContent='Correo o contraseña incorrectos'}},tt(){},
 async msave(e){const st=S.staff[e.id],d=e.d,[y,mo,dd]=d.split('-').map(Number),a=mins($('#ei').value),b=mins($('#eo').value),base=new Date(y,mo-1,dd).getTime(),i=base+a*6e4,o=base+(b<=a?b+1440:b)*6e4;await db.doc('marks/'+e.id+'_'+d).set({sid:e.id,date:d,in:i,out:o,late:o>win(st,d).E+6e5,dec:'a',extra:isRest(st,d)})},
 async mdel(e){await db.doc('marks/'+e.id+'_'+e.d).delete()},
 print(){$('#ov').innerHTML=`<div class="np" style="text-align:center;margin-bottom:10px"><button class="p" data-a="prt">Imprimir</button> <button data-a="ovx">Cerrar</button></div>`+recibo();$('#ov').style.display='block'},
 ovx(){$('#ov').style.display='none'},
 prt(){window.print()},
 t0(){stopc();T={s:'home',v:''}},t1(){T={s:'opt',v:''}},t2(){T={s:'num',v:''}},t3(){scan()}};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.n){cm+=+b.dataset.n;cy+=Math.floor(cm/12);cm=((cm%12)+12)%12}
 else if(b.dataset.d&&!b.dataset.a){V.day=b.dataset.d}
 else if(b.dataset.k){const k=b.dataset.k;if(k==='x')T.v=T.v.slice(0,-1);else if(k==='ok'){const n=T.v;T.v='';res(await marcar(n));return}else if(T.v.length<10)T.v+=k}
 else if(b.dataset.a&&A[b.dataset.a]){await A[b.dataset.a](b.dataset)}else return;
 render()});
document.addEventListener('change',async e=>{const t=e.target,f=t.dataset.f;
 if(t.id==='cam'&&t.files[0]){const v=await decImg(t.files[0]).catch(()=>null);stopc();res(v?await marcar(v):'x2');return}
 if(!f)return;
 if(f==='sel'){V.sel=t.value;return}
 const id=V.v==='liq'?V.sel:V.sid,st=S.staff[id];if(!st)return;
 if(f==='rest'){const s=new Set(st.rest||[]);t.checked?s.add(+t.dataset.w):s.delete(+t.dataset.w);db.doc('staff/'+id).update({rest:[...s]})}
 else db.doc('staff/'+id).update({[f]:f==='rate'||f==='xrate'?+t.value:t.value})});
function sub(c){db.collection(c).onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());S[c]=o;if(!(T.s==='num'||T.s==='scan'))render()},()=>{})}
let auth,subd=0;try{firebase.initializeApp(FB);db=firebase.firestore();auth=firebase.auth()}catch(e){$('#app').innerHTML='<div class="tb">Falta configurar la conexión</div>'}
if(db){const go=()=>{if(!subd){subd=1;['staff','auth','marks'].forEach(sub)}};if(tab){go();render()}else auth.onAuthStateChanged(u=>{canEdit=!!u;if(u)go();render()})}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
