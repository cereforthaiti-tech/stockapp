/* Noyau commun : exécuté sur le serveur (Vercel) et dans le navigateur (lecture). */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.makeCore=factory()})(typeof self!=='undefined'?self:this,function(){
return function makeCore(DB,save,S){
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const clean=(s,l)=>{if(/[<>"]/.test(s||''))throw Error(`Les caractères < > " sont interdits (${l}).`)};
const migr=()=>{DB.commandes.forEach(c=>{if(c.statut=='Facturée')c.statut='Facturé';if(c.statut=='Annulée')c.statut='Annulé'});
 const M={'Facturé - en cours de traitement':'Factures finies','Traité':'Archives Factures'};DB.factures.forEach(f=>{if(M[f.statut])f.statut=M[f.statut]})};
const tx=f=>{const snap=JSON.stringify(DB);try{const r=f();save();return r}catch(e){const o=JSON.parse(snap);for(const k in DB)delete DB[k];Object.assign(DB,o);try{save()}catch(_){}throw e}};
const eq=(a,b)=>String(a||'').trim().toLowerCase()==String(b||'').trim().toLowerCase();
const nm=(a,i)=>(a.find(x=>x.id==i)||{}).nom;
const nid=()=>++DB.seq;
const sorted=a=>[...a].sort((x,y)=>String(x.nom).localeCompare(String(y.nom)));
const bal=a=>a.reduce((t,x)=>t+(x.type=='Entrée'?x.qte:-x.qte),0);
const dispo=(pid,ex)=>bal(DB.mouvements.filter(x=>x.produit_id==pid))-DB.factures.filter(f=>f.statut=='Non livré'&&f.id!=ex).reduce((a,f)=>a+DB.lignes.filter(l=>l.facture_id==f.id&&l.produit_id==pid).reduce((c,l)=>c+l.qte,0),0);
const dup=(t,n,ex)=>DB[t].some(x=>x.id!=ex&&eq(x.nom,n));
const LIM={depots:20,divisions:10};

function entSave(t,b,id){return tx(()=>{
 const n=(b.nom||'').trim();if(!n)throw Error('Nom requis.');clean(n,'nom');
 if(!id&&LIM[t]&&DB[t].length>=LIM[t])throw Error(`Maximum ${LIM[t]} atteint.`);
 let f={nom:n};
 if(t=='produits'){const dv=+b.division_id;if(!dv)throw Error('Division requise.');
  if(dup(t,n,id))throw Error('Doublon refusé : ce produit existe déjà (une seule fois, dans une seule division).');
  if(DB.produits.filter(p=>p.division_id==dv&&p.id!=id).length>=300)throw Error('Maximum 300 produits par division.');
  if(id){const p=DB.produits.find(x=>x.id==id);if(p.division_id!=dv&&(DB.lignes.some(l=>l.produit_id==id)||DB.commandes.some(c=>c.lignes.some(l=>l.produit_id==id))))throw Error('Division non modifiable : ce produit est déjà utilisé dans des factures ou commandes.')}
  f.division_id=dv;}
 else if(t=='chauffeurs'){f={nom:n,nif:(b.nif||'').trim(),plaque:(b.plaque||'').trim(),telephone:(b.telephone||'').trim()};
  if(!f.nif||!f.plaque||!f.telephone)throw Error('Nom, NIF, plaque et téléphone sont obligatoires.');clean(f.nif+f.plaque+f.telephone,'NIF, plaque, téléphone');
  if(DB.chauffeurs.some(x=>x.id!=id&&eq(x.nif,f.nif)))throw Error('Ce NIF est déjà enregistré pour un autre chauffeur.');
  if(b.licence){f.licence=b.licence;f.licv=Date.now()}}
 else if(dup(t,n,id))throw Error('Doublon refusé : cet enregistrement existe déjà.');
 let r=id?DB[t].find(x=>x.id==id):null;if(id&&!r)throw Error('Introuvable.');
 if(!r){r={id:nid()};DB[t].push(r)}Object.assign(r,f);return{id:r.id}})}

function chkHead(b){if(!b.date)throw Error('Date requise.');
 for(const[k,t]of[['client_id','clients'],['division_id','divisions'],['depot_id','depots']])if(!DB[t].some(x=>x.id==b[k]))throw Error('Client, division et dépôt sont obligatoires.')}
function chkLines(div,ls){if(!ls||!ls.length)throw Error('Au moins un produit est requis.');const seen=new Set();
 for(const l of ls){const p=DB.produits.find(x=>x.id==l.produit_id);if(!p)throw Error('Produit inconnu.');
  if(p.division_id!=div)throw Error(`Produit hors division : « ${p.nom} ».`);
  if(!(l.qte>0))throw Error('Quantité invalide.');
  if(seen.has(+l.produit_id))throw Error(`Produit en double dans la facture : « ${p.nom} ».`);seen.add(+l.produit_id)}}
function sortir(f){const ls=DB.lignes.filter(l=>l.facture_id==f.id);
 for(const l of ls){const sd=bal(DB.mouvements.filter(x=>x.produit_id==l.produit_id&&x.depot_id==f.depot_id));
  if(l.qte>sd)throw Error(`Stock insuffisant dans le dépôt « ${nm(DB.depots,f.depot_id)} » pour « ${nm(DB.produits,l.produit_id)} » (disponible ${sd}).`)}
 const dt=today();ls.forEach(l=>DB.mouvements.push({id:nid(),date:dt,depot_id:f.depot_id,produit_id:l.produit_id,type:'Sortie',qte:l.qte,ref:'Livraison '+f.numero,facture_id:f.id}));
 f.sortie_faite=true;f.date_livraison=f.date_livraison||dt}
const saveFact=(b,id)=>tx(()=>{
 const num=(b.numero||'').trim();if(!num)throw Error('N° de facture requis.');clean(num,'n° de facture');
 if(DB.factures.some(f=>f.id!=id&&eq(f.numero,num)))throw Error('Ce n° de facture existe déjà.');
 chkHead(b);chkLines(b.division_id,b.lignes);
 let f=id?DB.factures.find(x=>x.id==id):null;if(id&&!f)throw Error('Facture introuvable.');
 if(f&&f.sortie_faite)DB.mouvements=DB.mouvements.filter(m=>m.facture_id!=f.id);
 for(const l of b.lignes){const d=dispo(l.produit_id,id);if(l.qte>d)throw Error(`Stock insuffisant pour « ${nm(DB.produits,l.produit_id)} » : disponible ${d}, demandé ${l.qte}.`)}
 if(!f){f={id:nid(),statut:'Non livré'};DB.factures.push(f)}
 Object.assign(f,{numero:num,date:b.date,client_id:+b.client_id,division_id:+b.division_id,depot_id:+b.depot_id,chauffeur_id:b.chauffeur_id?+b.chauffeur_id:null});
 if(f.statut!='Non livré'&&!f.chauffeur_id)throw Error('Chauffeur obligatoire pour une facture livrée.');
 DB.lignes=DB.lignes.filter(l=>l.facture_id!=f.id);b.lignes.forEach(l=>DB.lignes.push({facture_id:f.id,produit_id:+l.produit_id,qte:+l.qte}));
 if(f.sortie_faite)sortir(f);return{id:f.id}});
const setStat=(id,b)=>tx(()=>{const f=DB.factures.find(x=>x.id==id),st=b.statut??f.statut,ch=b.chauffeur_id!==undefined?b.chauffeur_id:f.chauffeur_id;
 if(!S.includes(st))throw Error('Statut invalide.');
 if(st!='Non livré'&&!ch)throw Error('Choisissez le chauffeur avant de changer le statut (livraison).');
 if(f.sortie_faite&&st=='Non livré')throw Error("Une facture déjà livrée ne peut pas revenir à « Non livré ».");
 if(st!='Non livré'&&!f.sortie_faite)sortir(f);
 f.statut=st;f.chauffeur_id=ch?+ch:null;return{}});
const saveCmd=(b,id)=>tx(()=>{chkHead(b);chkLines(b.division_id,b.lignes);
 let c=id?DB.commandes.find(x=>x.id==id):null;
 if(c&&c.statut!='En attente')throw Error('Suivi déjà facturé ou annulé : non modifiable.');
 if(!c){c={id:nid(),statut:'En attente'};DB.commandes.push(c)}
 Object.assign(c,{date:b.date,client_id:+b.client_id,division_id:+b.division_id,depot_id:+b.depot_id,chauffeur_id:b.chauffeur_id?+b.chauffeur_id:null,lignes:b.lignes.map(l=>({produit_id:+l.produit_id,qte:+l.qte}))});return{id:c.id}});
const factCmd=(id,b)=>tx(()=>{const c=DB.commandes.find(x=>x.id==id);if(!c||c.statut!='En attente')throw Error('Suivi non facturable.');
 const r=saveFact(b);
 Object.assign(c,{date:b.date,client_id:+b.client_id,division_id:+b.division_id,depot_id:+b.depot_id,chauffeur_id:b.chauffeur_id?+b.chauffeur_id:null,lignes:b.lignes.map(l=>({produit_id:+l.produit_id,qte:+l.qte})),statut:'Facturé',facture_id:r.id});return r});
const saveMv=(b,id)=>tx(()=>{const ref=(b.ref||'').trim();clean(ref,'référence');
 if(!(b.qte>0))throw Error('Quantité invalide.');if(!b.date)throw Error('Date requise.');
 if(!DB.depots.some(x=>x.id==b.depot_id)||!DB.produits.some(x=>x.id==b.produit_id))throw Error('Dépôt et produit requis.');
 if(b.type=='Entrée'){if(!ref)throw Error("Le n° de bon d'entrée est obligatoire.");
  if(DB.mouvements.some(x=>x.id!=id&&x.type=='Entrée'&&eq(x.ref,ref)))throw Error("Entrée refusée : ce n° de bon d'entrée existe déjà.")}
 let m=id?DB.mouvements.find(x=>x.id==id):null;if(m&&m.facture_id)throw Error('Sortie automatique : modifiez la facture correspondante.');
 const old=m?{d:m.depot_id,p:m.produit_id}:null;
 if(!m){m={id:nid()};DB.mouvements.push(m)}
 Object.assign(m,{date:b.date,depot_id:+b.depot_id,produit_id:+b.produit_id,type:b.type,qte:+b.qte,ref});
 for(const[d,p]of[[m.depot_id,m.produit_id],...(old?[[old.d,old.p]]:[])])
  if(bal(DB.mouvements.filter(x=>x.produit_id==p&&x.depot_id==d))<0)throw Error('Opération refusée : le stock du dépôt deviendrait négatif.');
 return{id:m.id}});

const api=async(u,m='GET',b)=>{const[path,qs]=u.split('?'),q=Object.fromEntries(new URLSearchParams(qs||'')),[t,id0,act]=path.split('/'),id=+id0||0;b=b||{};
 if(['depots','divisions','clients','produits','chauffeurs'].includes(t)){
  if(m=='GET'){let a=DB[t];if(t=='produits')a=a.filter(p=>!q.division||p.division_id==q.division).map(p=>({...p,division:nm(DB.divisions,p.division_id)}));return sorted(a)}
  return entSave(t,b,id)}
 if(t=='dispo'){const r={};DB.produits.forEach(p=>r[p.id]=dispo(p.id,+q.exclude||0));return r}
 if(t=='factures'){
  if(m=='POST')return saveFact(b,0);if(m=='PUT')return saveFact(b,id);if(m=='PATCH')return setStat(id,b);
  return DB.factures.filter(f=>(!q.division||f.division_id==q.division)&&(!q.statut||f.statut==q.statut))
   .sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id).map(f=>{const ls=DB.lignes.filter(l=>l.facture_id==f.id);
    return{...f,client:nm(DB.clients,f.client_id),division:nm(DB.divisions,f.division_id),depot:nm(DB.depots,f.depot_id),
    produits:ls.map(l=>nm(DB.produits,l.produit_id)+' x'+l.qte).join(', '),
    lignes:ls.map(l=>({produit_id:l.produit_id,produit:nm(DB.produits,l.produit_id),qte:l.qte})),chauffeur:DB.chauffeurs.find(c=>c.id==f.chauffeur_id)||null}})}
 if(t=='commandes'){
  if(act=='facturer')return factCmd(id,b);
  if(m=='POST')return saveCmd(b,0);if(m=='PUT')return saveCmd(b,id);
  if(m=='PATCH')return tx(()=>{const c=DB.commandes.find(x=>x.id==id);if(c.statut!='En attente')throw Error('Suivi non modifiable.');c.statut='Annulé';return{}});
  return [...DB.commandes].sort((a,b)=>b.id-a.id).map(c=>({...c,numero:'SUI-'+c.id,client:nm(DB.clients,c.client_id),division:nm(DB.divisions,c.division_id),depot:nm(DB.depots,c.depot_id),
   chauffeur:nm(DB.chauffeurs,c.chauffeur_id),produits:c.lignes.map(l=>nm(DB.produits,l.produit_id)+' x'+l.qte).join(', '),facture:(DB.factures.find(f=>f.id==c.facture_id)||{}).numero}))}
 if(t=='mouvements'){
  if(m=='POST')return saveMv(b,0);if(m=='PUT')return saveMv(b,id);
  return [...DB.mouvements].reverse().slice(0,100).map(x=>({...x,depot:nm(DB.depots,x.depot_id),produit:nm(DB.produits,x.produit_id)}))}
 if(t=='inventaire')return DB.produits.map(p=>{const mv=DB.mouvements.filter(x=>x.produit_id==p.id&&(q.depot_id=='all'||x.depot_id==q.depot_id));
  const sum=ty=>mv.filter(x=>x.type==ty).reduce((a,x)=>a+x.qte,0);
  return{division:nm(DB.divisions,p.division_id),produit:p.nom,entrees:sum('Entrée'),sorties:sum('Sortie')}})
  .sort((a,b)=>a.division.localeCompare(b.division)||a.produit.localeCompare(b.produit));
 if(t=='suivi'){const r={};DB.factures.forEach(f=>{const k=nm(DB.divisions,f.division_id)+'|'+f.statut;r[k]=(r[k]||0)+1});
  return Object.entries(r).map(([k,n])=>({division:k.split('|')[0],statut:k.split('|')[1],n}))}
 if(t=='restore')return tx(()=>{for(const k in DB)delete DB[k];Object.assign(DB,b);norm();return{}});
 throw Error('Route inconnue')};

const norm=()=>{['depots','divisions','clients','produits','chauffeurs','factures','lignes','mouvements','commandes'].forEach(k=>DB[k]=DB[k]||[]);DB.seq=DB.seq||0;migr()};
return{api,nm,eq,today,migr,norm};
}});
