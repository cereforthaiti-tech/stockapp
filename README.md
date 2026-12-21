# Gestion Stock & Factures — DÉPOT NORD (vèsyon done pataje)

Done yo sove sou **sèvè** (Upstash Redis), kidonk tout telefòn, tablèt ak òdinatè wè menm bagay la.
Aplikasyon an pwoteje ak yon **modpas** (`APP_PASSWORD`).

## Fichye yo (tout nan rasin depo a)
```
index.html   core.js   package.json   vercel.json
api/rpc.js   api/db.js   lib/store.js
```

## Etap pou deplwaye
1. **GitHub**: mete tout fichye yo nan rasin yon depo (pa nan sou-dosye).
```
git init
git add .
git commit -m "Vèsyon done pataje"
git branch -M main
git remote add origin https://github.com/NON-ITILIZATÈ/stock-app.git
git push -u origin main
```
2. **Vercel**: https://vercel.com/new -> chwazi depo a -> Framework Preset = **Other** -> Deploy.
3. **Baz done**: nan pwojè a sou Vercel -> onglè **Storage** (oswa Marketplace) -> kreye **Upstash Redis** (plan gratis) -> **Connect Project**.
   Sa ajoute otomatikman varyab `KV_REST_API_URL` ak `KV_REST_API_TOKEN`
   (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` mache tou).
4. **Modpas**: Settings -> Environment Variables -> ajoute `APP_PASSWORD` = modpas ou chwazi (Production + Preview).
5. **Redeploy**: Deployments -> dènye deplwaman -> Redeploy (pou varyab yo pran efè).
6. Louvri sit la, antre modpas la. Fè menm bagay sou lòt aparèy yo.

## Transfere ansyen done yo (vèsyon yon sèl aparèy)
Nan ansyen aplikasyon an: **Données de base -> Exporter les données**.
Nan nouvo sit la: **Données de base -> Restaurer une sauvegarde** (chwazi fichye .json a).

## Si gen pwoblèm
- **« Ouvrez l'application depuis son adresse web »** (oswa erè `makeCore`) -> ou louvri fichye `index.html` la dirèkteman nan telefòn lan. Itilize **lyen Vercel la** (https://…vercel.app). San Entènèt, sou yon sèl aparèy: `stock-app-local.html`.
- **« APP_PASSWORD n'est pas configuré »** -> etap 4 + 5.
- **« Base de données non configurée »** -> etap 3 + 5.
- **404** -> `index.html` pa nan rasin depo a.
- **Konfli** -> si de moun anrejistre an menm tan epi sistèm nan pa rive, refè aksyon an (ra).
- Done yo rafrechi lè ou chanje paj oswa klike **↻ Actualiser**.

## Limit
- Yon sèl modpas pou tout moun.
- Done prensipal yo (san foto pèmi) dwe rete anba ~1 Mo sou plan gratis Upstash (plizyè milye fakti). Foto pèmi yo sove apa.
- Sove yon sauvegarde (Exporter) regilyèman.
