// Horas normales y extras de una marcada
hrs=(st,m)=>{
 if(!m.out)return{n:0,x:0};
 // Dia de descanso: todo es extra
 if(isRest(st,m.date))return{n:0,x:(m.out-m.in)/36e5};
 const w=win(st,m.date);
 const n=Math.max(0,Math.min(m.out,w.E)-Math.max(m.in,w.S));
 // Antes o despues del horario: solo si se autorizo o se acepto, pasados los 10 min
 let x=0;
 if(S.auth[st.id+'_'+m.date]||m.dec==='a'){
  const antes=Math.max(0,Math.min(m.out,w.S)-m.in),despues=Math.max(0,m.out-Math.max(m.in,w.E));
  x=(antes>6e5?antes:0)+(despues>6e5?despues:0);
 }
 return{n:n/36e5,x:x/36e5};
};
