# Gestion Stock & Factures — DÉPOT NORD (done pataje ak Supabase)

Done yo sove nan **Supabase** (Postgres), kidonk tout telefòn, tablèt ak òdinatè wè menm bagay la.
Aplikasyon an pwoteje ak yon **modpas** (`APP_PASSWORD`). Kle Supabase a rete sou sèvè a sèlman.

## Fichye yo (tout nan rasin depo a)
```
index.html   core.js   package.json   vercel.json   supabase.sql
api/rpc.js   api/db.js   lib/store.js
```

## Etap pou deplwaye
1. **GitHub**: mete tout fichye yo nan rasin yon depo (pa nan sou-dosye) epi `git push`.
2. **Vercel**: https://vercel.com/new -> chwazi depo a -> Framework Preset = **Other** -> Deploy.
3. **Supabase**: https://supabase.com -> *New project* (plan Free; chwazi yon modpas baz done ak yon rejyon).
4. **Kreye tablo yo**: nan Supabase -> *SQL Editor* -> *New query* -> kole tout kontni `supabase.sql` -> **Run**. Li dwe di *Success*.
5. **Kle yo**: Supabase -> *Project Settings -> API Keys* (oswa bouton *Connect*):
   - **Project URL**: `https://xxxxxxxx.supabase.co`
   - **Secret key**: `sb_secret_...` (oswa ansyen kle `service_role`).
   - Pa janm mete kle sa a nan paj la, nan GitHub, oswa nan yon foto. Se kle sèvè a sèlman.
6. **Vercel** -> Settings -> Environment Variables (Production + Preview):

   | Non | Valè |
   |---|---|
   | `SUPABASE_URL` | Project URL la |
   | `SUPABASE_SECRET_KEY` | Secret key la |
   | `APP_PASSWORD` | modpas ou chwazi pou aplikasyon an |

   (Si w itilize entegrasyon Supabase nan Vercel Marketplace, li ajoute `SUPABASE_URL` ak `SUPABASE_SERVICE_ROLE_KEY` poukont li: kòd la aksepte yo tou.)
7. **Redeploy**: Deployments -> dènye deplwaman -> Redeploy (pou varyab yo pran efè).
8. Louvri **lyen Vercel la** (https://…vercel.app), antre modpas la. Fè menm bagay sou lòt aparèy yo.

## Transfere ansyen done yo
Nan ansyen aplikasyon an: **Données de base -> Exporter les données**.
Nan nouvo sit la: **Données de base -> Restaurer une sauvegarde** (chwazi fichye .json a).

## Si gen pwoblèm
- **« Tables Supabase absentes »** -> etap 4 (fè `supabase.sql` la).
- **« Clé Supabase refusée »** -> etap 5-6: itilize **Secret key**, pa Publishable/anon, epi Redeploy.
- **« Base de données non configurée »** -> etap 6 + 7.
- **« APP_PASSWORD n'est pas configuré »** -> etap 6 + 7.
- **« Supabase injoignable »** -> pwojè Supabase a ka an pòz (gade anba) oswa `SUPABASE_URL` pa bon.
- **Kamera pa louvri** -> aplikasyon an dwe louvri ak lyen https Vercel la, epi aksepte pèmisyon kamera a nan navigatè a (ikòn bò adrès la > Autorisations > Caméra).
- **404** -> `index.html` pa nan rasin depo a.
- **« Ouvrez l'application depuis son adresse web »** -> ou louvri fichye a dirèkteman; itilize lyen Vercel la.

## Limit ak atansyon
- **Plan Free Supabase**: pwojè a mete **an pòz apre 1 semèn san aktivite** (yon kèk demann pa jou ase pou evite sa). Ou ka reprann li (*Resume project*) pandan 1 an. Plan Pro pa janm an pòz. Baz la limite a 500 Mo.
- Yon sèl modpas pou tout moun.
- Fè yon sauvegarde (Exporter) regilyèman.
- Fichye `supabase.sql` la aktive sekirite (RLS): sèlman sèvè a (kle sekrè) ka li oswa ekri done yo.
