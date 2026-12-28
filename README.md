# branching-strategy

Repozitorijum za definisanje i isprobavanje git branching strategije.

## Feature flags

Nedovršen kod ide u `main` iza flaga umesto na dugu granu.

- Flag se uključuje env varijablom `FEATURE_<IME>=true` (vidi `src/flags.js`). Podrazumevano je isključen.
- Svaki flag ima vlasnika i rok za brisanje. Upiši ih u opis PR-a koji uvodi flag.
- Kad je funkcionalnost stabilna, flag i stara grana koda se brišu u posebnom PR-u.
- Aktivni flagovi:
  - `FEATURE_SEARCH`: komanda `search <upit>` (vlasnik: dev B, rok za brisanje: v0.3.0)
