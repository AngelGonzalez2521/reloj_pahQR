const FB={};
(()=>{
const sb=supabase.createClient(SB.url,SB.key),q=()=>sb.from('docs');
window.sbRpc=(f,a)=>sb.rpc(f,a);
const db={
 doc(p){const[c,id]=p.split('/');return{
  async set(d){const{error}=await q().upsert({col:c,id,data:d});if(error)throw error},
  async update(d){const{data:r}=await q().select('data').eq('col',c).eq('id',id).maybeSingle();const{error}=await q().upsert({col:c,id,data:{...(r?r.data:{}),...d}});if(error)throw error},
  async delete(){const{error}=await q().delete().eq('col',c).eq('id',id);if(error)throw error}}},
 collection(c){return{onSnapshot(cb,er){
  const load=async()=>{const{data,error}=await q().select('id,data').eq('col',c);if(error){er&&er(error);return}cb({docs:data.map(r=>({id:r.id,data:()=>r.data}))})};
  load();sb.channel('rt-'+c).on('postgres_changes',{event:'*',schema:'public',table:'docs'},load).subscribe();setInterval(load,30000)}}}};
const au={
 async signInWithEmailAndPassword(e,p){const{error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)throw error},
 signOut(){return sb.auth.signOut()},
 onAuthStateChanged(f){sb.auth.getSession().then(({data})=>f(data.session&&data.session.user));sb.auth.onAuthStateChange((ev,s)=>f(s&&s.user))}};
window.firebase={initializeApp(){},firestore:()=>db,auth:()=>au};
})();
