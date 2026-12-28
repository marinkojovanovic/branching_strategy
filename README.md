# branching-strategy

Repozitorijum za definisanje i isprobavanje git branching strategije.

## Korišćenje

```bash
node src/index.js add kupi mleko      # dodaj
node src/index.js list pending        # list [all|done|pending]
node src/index.js done 1              # označi kao završeno
node src/index.js edit 1 kupi hleb    # izmeni tekst
node src/index.js rm 1                # obriši
node src/index.js clear               # obriši sve završene
node src/index.js export > todos.csv  # CSV export
```

Stanje se čuva u `todos.json` (ili u fajlu iz `TODO_FILE`).

## Feature flags

Nedovršen kod ide u `main` iza flaga umesto na dugu granu.

- Flag se uključuje env varijablom `FEATURE_<IME>=true` (vidi `src/flags.js`). Podrazumevano je isključen.
- Svaki flag ima vlasnika i rok za brisanje. Upiši ih u opis PR-a koji uvodi flag.
- Kad je funkcionalnost stabilna, flag i stara grana koda se brišu u posebnom PR-u.
- Aktivni flagovi:
  - `FEATURE_SEARCH`: komanda `search <upit>` (vlasnik: dev B, rok za brisanje: v0.3.0)
