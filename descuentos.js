// Descuentos manuales por funcionario (fecha, importe y motivo)
S.disc={};
const fdate=d=>String(d).split('-').reverse().join('/');
liq=function(st,y,mo){const last=new Date(y,mo+1,0).getDate();let N=0,X=0;
 for(let d=1;d<=last;d++){const m=S.marks[st.id+'_'+y+'-'+pad(mo+1)+'-'+pad(d)];if(m&&m.out){const h=hrs(st,m);N+=h.n;X+=h.x}}
 const ym=y+'-'+pad(mo+1),D=Object.entries(S.disc||{}).map(([i,v])=>({...v,i})).filter(v=>v.sid===st.id&&String(v.date).startsWith(ym)).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const rate=+st.rate||0,xr=+st.xrate||0,hab=N*rate,ext=X*xr,des=D.reduce((s,v)=>s+(+v.amount||0),0),tot=hab+ext-des;
 return{N,X,sh:N,fal:0,rate,xr,hab,ext,des,D,tot,liq:Math.ceil(tot-1e-9),last}};
recibo=function(){const st=S.staff[V.sel],L=liq(st,cy,cm),p=`01/${pad(cm+1)}/${cy} al ${L.last}/${pad(cm+1)}/${cy}`;
 const dr=L.D.length?L.D.map(v=>`<tr><td>Descuento: ${esc(v.reason||'Sin motivo')} (${esc(fdate(v.date))})</td><td></td><td>−${money(v.amount)}</td></tr>`).join(''):`<tr><td>Descuentos</td><td></td><td>${money(0)}</td></tr>`;
 return`<div class="rc"><h2 style="margin:0">Pah! Que Rico</h2><div>Propietario: Santiago Escobal</div><h3>RECIBO DE SUELDO</h3><div>Período: ${p}</div><div>Funcionario: <b>${esc(st.name)} ${esc(st.last)}</b> · Nº ${esc(st.num)}</div><div>Valor hora: ${money(L.rate)} · Valor hora extra: ${money(L.xr)}</div>
 <table style="margin-top:10px"><tr><th>Concepto</th><th>Cantidad</th><th>Importe</th></tr><tr><td>Horas normales</td><td>${hh(L.N)} h</td><td>${money(L.hab)}</td></tr><tr><td>Horas extras</td><td>${hh(L.X)} h</td><td>${money(L.ext)}</td></tr>${dr}<tr><th colspan="2">TOTAL LÍQUIDO A COBRAR</th><th>${money(L.liq)}</th></tr></table><br><br><div>Firma: ____________________</div></div>`};
function discBox(st){const L=liq(st,cy,cm),hoy=new Date(),def=(hoy.getFullYear()===cy&&hoy.getMonth()===cm)?ds(hoy):cy+'-'+pad(cm+1)+'-01';
 return`<div class="card"><b>Descuentos del mes</b>${L.D.map(v=>`<div class="row"><span style="flex:1">${esc(fdate(v.date))} · ${esc(v.reason||'Sin motivo')}</span><b>−${money(v.amount)}</b><button class="d" data-a="ddel" data-id="${esc(v.i)}">Quitar</button></div>`).join('')||'<div class="mu">Sin descuentos</div>'}
 <div class="row"><input type="date" id="dd" value="${def}"></div><div class="row"><input id="da" type="number" step="any" placeholder="Importe ($)"><input id="dr" placeholder="Motivo (opcional)"></div><div class="row"><button class="p" data-a="dadd">Agregar descuento</button></div><div class="bad" id="de" style="font-size:14px"></div></div>`}
A.dadd=async function(){const d=$('#dd').value,a=parseFloat($('#da').value),r=$('#dr').value.trim();if(!d||!(a>0)){$('#de').textContent='Ingrese fecha e importe';return}
 const id=V.sid+'_'+Date.now(),o={sid:V.sid,date:d,amount:a,reason:r};S.disc[id]=o;await db.doc('disc/'+id).set(o)};
A.ddel=async function(e){delete S.disc[e.id];await db.doc('disc/'+e.id).delete()};
const _render=render;
render=function(){const kv=['dd','da','dr'].map(i=>{const e=document.getElementById(i);return e?e.value:null});_render();
 if(tab||!canEdit||V.v!=='liq'||!S.staff[V.sid])return;
 const st=S.staff[V.sid],L=liq(st,cy,cm),c=[...document.querySelectorAll('main .card')].find(x=>x.textContent.includes('Total a cobrar'));
 if(c){c.insertAdjacentHTML('beforebegin',discBox(st));
  const n=Object.values(S.marks).filter(x=>x.sid===st.id&&x.out&&x.date.startsWith(cy+'-'+pad(cm+1))).length;
  c.innerHTML=`<div>Días trabajados: <b>${n}</b></div><div>Horas trabajadas: <b>${hh(L.N)}</b> · Horas extras: <b>${hh(L.X)}</b></div><div>Horas normales: ${money(L.hab)} · Extras: ${money(L.ext)} · Descuentos: −${money(L.des)}</div><h3>Total a cobrar: ${money(L.liq)}</h3>`;
  ['dd','da','dr'].forEach((i,k)=>{const e=document.getElementById(i);if(e&&kv[k]!==null)e.value=kv[k]})}};
if(!TAB&&db)sub('disc');
