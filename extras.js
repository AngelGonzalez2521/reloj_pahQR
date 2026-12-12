// Horas normales y extras de una marcada
hrs=(st,m)=>{
 if(!m.out)return{n:0,x:0};
 // Dia de descanso: todo es extra
 if(isRest(st,m.date))return{n:0,x:(m.out-m.in)/36e5};
 const w=win(st,m.date);
 // Hasta 10 min de diferencia se toma la hora del horario
 const red=(t,h)=>Math.abs(t-h)<=6e5?h:t;
 const i=red(m.in,w.S),o=red(m.out,w.E);
 const n=Math.max(0,Math.min(o,w.E)-Math.max(i,w.S));
 let x=0;
 if(S.auth[st.id+'_'+m.date]||m.dec==='a')x=Math.max(0,Math.min(o,w.S)-i)+Math.max(0,o-Math.max(i,w.E));
 return{n:n/36e5,x:x/36e5};
};
// Liquidacion: solo lo trabajado hasta hoy. Las faltas no se pagan
liq=(st,y,mo)=>{
 let N=0,X=0,fal=0;
 const hoy=ds(new Date()),ult=new Date(y,mo+1,0).getDate(),mes=y+'-'+pad(mo+1);
 for(let d=1;d<=ult;d++){
  const k=mes+'-'+pad(d);if(k>hoy)break;
  const m=S.marks[st.id+'_'+k];
  if(m&&m.out){const h=hrs(st,m);N+=h.n;X+=h.x}else if(!m&&stat(st,k)==='r')fal++;
 }
 const rate=+st.rate||0,xr=+st.xrate||0,hab=N*rate,ext=X*xr,tot=hab+ext;
 const last=hoy.startsWith(mes)?new Date().getDate():ult;
 return{N,X,sh:N,fal,sc:sched(st),rate,xr,hab,ext,des:0,tot,liq:Math.ceil(tot-1e-9),last};
};
// Las faltas se cuentan desde el dia 1 del mes en que se creo el funcionario
const estado=stat;
stat=(st,d)=>estado({...st,since:(st.since||d).slice(0,7)+'-01'},d);
