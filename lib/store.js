// Stockage : Upstash Redis (REST) — variables ajoutées automatiquement par Vercel Storage.
const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,TOK=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const LUA="local cur=redis.call('GET',KEYS[1]) if not cur then cur='0' end if cur==ARGV[1] then redis.call('SET',KEYS[2],ARGV[2]) redis.call('SET',KEYS[1],ARGV[3]) return 1 end return 0";
const MEM=global.__MEM=global.__MEM||{};
const mem=c=>{const[op,...x]=c;
 if(op=='GET')return MEM[x[0]]??null;if(op=='SET'){MEM[x[0]]=x[1];return'OK'}
 if(op=='MGET')return x.map(k=>MEM[k]??null);
 if(op=='EVAL'){const[,,k1,k2,a1,a2,a3]=x;const cur=MEM[k1]??'0';if(cur==a1){MEM[k2]=a2;MEM[k1]=a3;return 1}return 0}
 throw Error('cmd inconnue')};
async function exec(cmds){
 if(process.env.MEMORY_STORE)return cmds.map(mem);
 if(!URL_||!TOK)throw Error("Base de données non configurée : ajoutez Upstash Redis dans Vercel > Storage.");
 const r=await fetch(URL_+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+TOK,'Content-Type':'application/json'},body:JSON.stringify(cmds)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Error('Stockage : '+(j.error||r.status));
 return j.map(x=>{if(x.error)throw Error('Stockage : '+x.error);return x.result})}
async function version(){const[v]=await exec([['GET','stock:v']]);return +v||0}
async function load(){
 const[dbs,v]=await exec([['GET','stock:db'],['GET','stock:v']]);const db=dbs?JSON.parse(dbs):{};
 const ids=(db.chauffeurs||[]).filter(c=>c.hasLic).map(c=>c.id);
 if(ids.length){const[l]=await exec([['MGET',...ids.map(i=>'stock:lic:'+i)]]);ids.forEach((id,i)=>{const c=db.chauffeurs.find(x=>x.id==id);if(l[i])c.licence=l[i];delete c.hasLic})}
 return{db,v:+v||0}}
// licv = version de la licence au chargement : on n'écrit que les scans modifiés
async function save(db,v,lv){const copy=JSON.parse(JSON.stringify(db)),cmds=[];
 (copy.chauffeurs||[]).forEach(c=>{if(c.licence){if(lv[c.id]!==c.licv)cmds.push(['SET','stock:lic:'+c.id,c.licence]);c.hasLic=true;delete c.licence}});
 cmds.push(['EVAL',LUA,2,'stock:v','stock:db',String(v),JSON.stringify(copy),String(v+1)]);
 const res=await exec(cmds);return res[res.length-1]==1}
module.exports={load,save,version};
