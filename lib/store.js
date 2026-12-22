// Stockage : Supabase (Postgres) via l'API REST (PostgREST). Aucune dépendance npm.
// Variables Vercel : SUPABASE_URL + SUPABASE_SECRET_KEY (ou SUPABASE_SERVICE_ROLE_KEY). Clé SERVEUR uniquement.
const BASE=(process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'');
const KEY=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||'';
const REST=(process.env.SUPABASE_REST_URL||(BASE+'/rest/v1')).replace(/\/$/,'');
const clone=x=>JSON.parse(JSON.stringify(x));
const REF=((BASE.match(/^https?:\/\/([^.\/]+)\./)||[])[1])||'?';
function keyProblem(){
 if(KEY.startsWith('sb_publishable_'))return 'Vous avez mis la clé PUBLIQUE (sb_publishable_…) dans SUPABASE_SECRET_KEY. Il faut la clé SECRÈTE (sb_secret_…).';
 if(KEY.startsWith('eyJ')){try{const p=JSON.parse(Buffer.from(KEY.split('.')[1],'base64url').toString());
  if(p.role&&p.role!=='service_role')return 'Cette clé a le rôle « '+p.role+' » (clé publique). Il faut la clé secrète (sb_secret_…) ou service_role.'}catch(_){}}
 return ''}

// ---- mémoire (tests locaux uniquement : MEMORY_STORE=1)
const MEM=global.__MEM=global.__MEM||{db:{},v:0,lic:{}};
const memory={
 async version(){return MEM.v},
 async load(withLic=true){const db=clone(MEM.db);if(withLic)(db.chauffeurs||[]).forEach(c=>{if(MEM.lic[c.id])c.licence=MEM.lic[c.id]});return{db,v:MEM.v}},
 async save(db,v,lv){if(MEM.v!==v)return false;const copy=clone(db);
  (copy.chauffeurs||[]).forEach(c=>{if(c.licence){if(!(c.id in lv)||lv[c.id]!==c.licv)MEM.lic[c.id]=c.licence;delete c.licence}});
  MEM.db=copy;MEM.v=v+1;return true}};

// ---- Supabase
async function rest(path,opt={}){
 if(!KEY||(!BASE&&!process.env.SUPABASE_REST_URL))throw Error('Base de données non configurée : ajoutez SUPABASE_URL et SUPABASE_SECRET_KEY dans Vercel (Settings > Environment Variables).');
 const kp=keyProblem();if(kp)throw Error(kp);
 const h={apikey:KEY,'Content-Type':'application/json',...(opt.headers||{})};
 if(KEY.startsWith('eyJ'))h.Authorization='Bearer '+KEY;   // ancienne clé service_role (JWT) ; les clés sb_secret_ vont dans apikey seulement
 let r;try{r=await fetch(REST+path,{...opt,headers:h})}catch(e){throw Error('Supabase injoignable : '+e.message)}
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(_){}
 if(!r.ok){
  if(j&&j.code==='PGRST106')throw Error('Le schéma « public » n\'est pas exposé par l\'API (projet '+REF+'). Supabase > Settings > Data API : activez l\'API et ajoutez « public » aux schémas exposés. ['+j.code+']');
  if(j&&['PGRST205','PGRST202','42P01','42883'].includes(j.code))throw Error('Tables Supabase absentes dans le projet « '+REF+' » : exécutez supabase.sql dans le SQL Editor de CE projet, puis réessayez. ['+j.code+' : '+(j.message||'')+']');
  if(r.status===401||r.status===403)throw Error('Clé Supabase refusée : vérifiez SUPABASE_SECRET_KEY (clé secrète, pas la clé publique).');
  throw Error('Supabase : '+((j&&j.message)||t||r.status))}
 return j}
const supa={
 async version(){const r=await rest('/app_state?id=eq.1&select=version');return r&&r[0]?+r[0].version:0},
 async load(withLic=true){
  const r=await rest('/app_state?id=eq.1&select=version,data'),row=r&&r[0];
  if(!row)throw Error('Ligne app_state absente : exécutez le fichier supabase.sql.');
  const db=row.data||{};
  if(withLic){const l=await rest('/app_licences?select=chauffeur_id,image'),m={};(l||[]).forEach(x=>{m[x.chauffeur_id]=x.image});
   (db.chauffeurs||[]).forEach(c=>{if(m[c.id])c.licence=m[c.id]})}
  return{db,v:+row.version}},
 // lv = versions de scan au chargement : on n'écrit que les scans nouveaux ou modifiés
 async save(db,v,lv){const copy=clone(db),rows=[];
  (copy.chauffeurs||[]).forEach(c=>{if(c.licence){if(!(c.id in lv)||lv[c.id]!==c.licv)rows.push({chauffeur_id:c.id,image:c.licence});delete c.licence}});
  if(rows.length)await rest('/app_licences',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rows)});
  return (await rest('/rpc/save_state',{method:'POST',body:JSON.stringify({expected:v,new_data:copy})}))===true}};
module.exports=process.env.MEMORY_STORE?memory:supa;
