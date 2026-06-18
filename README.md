# Mokėjimų sekimas

Programėlė skirta sekti, ar sutarti mėnesiniai mokėjimai (vaiko išlaikymas,
kreditas, kita) gaunami pilnai. Visi duomenys, įskaitant nuotraukas,
saugomi TIK šio įrenginio naršyklėje — niekas nesiunčiama į jokį serverį.

## Diegimas (Vercel, nemokamai)

### 1. Įkėlimas į GitHub — svarbu daryti TEISINGAI

Dažniausia klaida: įkėlus failus per "Add file → Upload files" ir
nutempus VISĄ aplanką (su jo pavadinimu), GitHub kartais sukuria papildomą
aplanką VIDUJE repozitorijos, ir `package.json` atsiduria giliau nei
reikia. Tada Vercel negali rasti `package.json` ir build nepavyksta.

Teisingas būdas:
1. Sukurkite naują, tuščią GitHub repozitoriją (be README).
2. Atsidarykite išskleistą šio projekto aplanką savo kompiuteryje, kad
   matytumėte jo TURINĮ (`package.json`, `src`, `public` ir t.t. — visi
   greta vienas kito).
3. Pažymėkite VISUS šiuos failus/aplankus (Ctrl+A arba Cmd+A) **būnant
   aplanko viduje**.
4. GitHub repozitorijos puslapyje: "uploading an existing file" → nutempkite
   pažymėtus failus į naršyklės langą.
5. Po įkėlimo patikrinkite: ar `package.json` matomas TIESIOGIAI
   repozitorijos sąraše (ne aplanke)? Jei matote papildomą aplanką —
   ištrinkite repozitoriją ir kartokite iš naujo.

### 2. Vercel prijungimas

1. [vercel.com](https://vercel.com) → "Sign up" → "Continue with GitHub"
2. "Add New" → "Project" → pasirinkite šią repozitoriją
3. Framework Preset (arba "Application preset"): pasirinkite **Vite**
4. Likusius laukus (Build Command, Output Directory, Install Command)
   palikite TUŠČIUS arba automatinius — Vite preset juos užpildo pati.
5. "Deploy"

Po ~30-60 sekundžių gausite nuorodą, pvz. `mokejimu-sekimas.vercel.app`.

### Jei build nepavyksta

Pažiūrėkite Vercel build log (Deployments → spustelėkite nepavykusį
deployment'ą). Dažniausios klaidos:

- `vite: command not found` → `npm install` nebuvo paleistas arba
  nepavyko. Patikrinkite, ar `package-lock.json` įkeltas į repozitoriją.
- `ENOENT: package.json` → failai yra per giliai (žr. aukščiau, "1 žingsnis").
- Build praeina, bet svetainė rodo 404 → Framework Preset nustatytas
  neteisingai arba pasirinktas "Other" vietoje "Vite".

## Įsidiegimas į iPhone

1. Atidarykite Vercel nuorodą **Safari** naršyklėje (būtinai Safari).
2. "Bendrinti" → "Į pradžios ekraną".
3. Programa atsiras kaip įprasta programėlė.

## Atsarginės kopijos

Programėlėje yra "Atsarginė kopija" mygtukas — atsisiunčia visus duomenis
kaip `.json` failą. Rekomenduojama daryti kopiją periodiškai, nes
duomenys saugomi tik šiame įrenginyje/naršyklėje. Jei išvalysite naršyklės
duomenis arba pereisite į kitą įrenginį, atstatykite duomenis su
"Atkurti iš failo" mygtuku.

## Vystymas lokaliai

```bash
npm install
npm run dev
```
