const store=require('../lib/store.js'),makeCore=require('../core.js');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
  const p=process.env.APP_PASSWORD;
  if(!p)return res.status(500).json({erreur:"APP_PASSWORD n'est pas configuré dans Vercel (Settings > Environment Variables)."});
  if(req.headers['x-pass']!==p)return res.status(401).json({erreur:'Mot de passe requis.'});
  const have=+(req.query&&req.query.v);
  if(have>=0&&have===await store.version())return res.status(200).json({same:true});
  const{db,v}=await store.load();makeCore(db,()=>{},[]).norm();
  res.status(200).json({db,v});
 }catch(e){res.status(500).json({erreur:e.message})}};
