# Gestion Stock & Factures — DÉPOT NORD

Sit estatik: yon sèl fichye `index.html` (logo, PDF ak tout lojik andedan). Pa gen build, pa gen sèvè.

## Deplwaye ak GitHub + Vercel

1. Kreye yon depo vid sou GitHub (egzanp: `stock-app`), apre sa nan dosye sa a:

```
git init
git add .
git commit -m "Premye vèsyon"
git branch -M main
git remote add origin https://github.com/NON-ITILIZATÈ/stock-app.git
git push -u origin main
```

2. Sou https://vercel.com/new : chwazi depo a (*Import*).
3. Paramèt yo: **Framework Preset = Other**, kite *Build Command* ak *Output Directory* vid. Klike **Deploy**.
4. Chak `git push` apre sa redeplwaye sit la otomatikman.

## Opsyon san GitHub (CLI)

```
npm i -g vercel
vercel --prod
```

## Enpòtan

- Done yo sove **nan navigatè** (localStorage) epi yo pa pataje ant telefòn/òdinatè/itilizatè. Chak aparèy gen pwòp done li.
- Pou done pataje ant plizyè itilizatè, pwochen etap la se yon baz done sou entènèt (Turso) ak yon sèvè API.
- Sit la piblik: tout moun ki gen lyen an ka louvri aplikasyon an, men yo wè sèlman done pa yo (navigatè yo).
