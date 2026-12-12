// La tablet inicia sesion una vez con su propia cuenta y marca en el servidor
(()=>{
let ok=null;
const ver=tablet;
tablet=()=>{if(ok)return ver();if(ok===false){if(!$('#em'))login()}else $('#app').innerHTML='<div class="tb">Cargando…</div>'};
marcar=async num=>{const{data,error}=await sbRpc('marcar',{num:String(num).trim()});return error?'error':data};
tablet();
auth.onAuthStateChanged(u=>{const v=!!u;if(v!==ok){ok=v;tablet()}});
})();
