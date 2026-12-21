const makeCore=require('../core.js'),store=require('../lib/store.js');
const S=['Non livré','Livré','Factures finies','Archives Factures'];
const auth=req=>{const p=process.env.APP_PASSWORD;return!!p&&req.headers['x-pass']===p};
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
  if(!process.env.APP_PASSWORD)return res.status(500).json({erreur:"APP_PASSWORD n'est pas configuré dans Vercel (Settings > Environment Variables)."});
  if(!auth(req))return res.status(401).json({erreur:'Mot de passe requis.'});
  if(req.method!=='POST')return res.status(405).json({erreur:'Méthode non permise.'});
  const{u,m,b}=typeof req.body==='string'?JSON.parse(req.body):(req.body||{});
  for(let i=0;i<15;i++){
   const{db,v}=await store.load(false),core=makeCore(db,()=>{},S);core.norm();
   let lv={};db.chauffeurs.forEach(c=>{lv[c.id]=c.licv});
   let result;try{result=await core.api(u,m||'POST',b)}catch(e){return res.status(400).json({erreur:e.message})}
   if(u==='restore')lv={};   // restauration : on réécrit tous les scans
   if(await store.save(db,v,lv)){
    const lite=JSON.parse(JSON.stringify(db,(k,x)=>k=='licence'?undefined:x));
    return res.status(200).json({result,db:lite,v:v+1})}
   await new Promise(r=>setTimeout(r,15+Math.random()*90*(i+1)/3));
  }
  res.status(409).json({erreur:'Conflit : un autre appareil a modifié les données. Réessayez.'});
 }catch(e){res.status(500).json({erreur:e.message})}};
