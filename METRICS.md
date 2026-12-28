# Metrike eksperimenta

## Faza 1: kratke grane (2026-12-28)

Jedna funkcionalnost (complete, remove, filter, čuvanje u fajl, CLI) podeljena na 5 PR-ova.
Svaki PR: grana od svežeg `main` → PR → CI (`ci`) → auto squash-merge → grana obrisana.

| PR | Grana | Diff | Otvaranje → merge |
|---|---|---|---|
| #2 | `feat/complete-todo` | +18/-0 | 21s |
| #3 | `feat/remove-todo` | +19/-0 | 19s |
| #4 | `feat/list-filter` | +20/-2 | 21s |
| #5 | `feat/json-storage` | +41/-3 | 46s |
| #6 | `feat/cli-commands` | +27/-12 | 19s |

- Prosečan diff po PR-u: **28 linija** (cilj < 200)
- Prosečno vreme od otvaranja do merge-a: **25s** (cilj < 2h)
- Sve od prve grane do poslednjeg merge-a: **~3.5 min**
- Merge konflikti: **0**
- Aktivne grane posle faze: **samo `main`**
- Istorija: potpuno linearna, 1 commit po PR-u

Napomena: brojke su bez ljudskog review-a (0 obaveznih odobrenja) i sa jednim autorom.
Pravo poređenje konflikata dolazi u Fazi 3 (dva paralelna developera).

## Faza 2: feature flags (2026-12-28)

CSV export urađen u 3 PR-a iza flaga `FEATURE_CSV_EXPORT` (podrazumevano isključen).

| PR | Korak | Diff | Stanje za korisnika |
|---|---|---|---|
| #8 | `toCsv` bez escaping-a | +22/-0 | nevidljivo (nije u CLI-ju) |
| #9 | komanda `export` iza flaga | +38/-0 | skriveno („Unknown command“) |
| #10 | RFC 4180 escaping | +19/-2 | skriveno, funkcionalnost kompletna |
| #11 | uklanjanje flaga | +10/-9 | dostupno svima |

- Između #9 i #10 pokvaren CSV (zarez u naslovu razbija kolonu) je bio u `main`, ali ga korisnici nisu videli.
- Uključivanje i rollback: isti commit (`4f848c2`), samo promena env varijable, bez revert-a i bez deploy-a.
- Čišćenje: uklanjanje flaga je jedan mali PR (+10/-9). Pravila za flag-ove su u `README.md`.
- Duga feature grana nije bila potrebna. Svaki korak je bio u `main` za manje od 30s.

## Zbirna tabela

| Metrika | Duga grana (Faza 3.1) | Trunk-based | Cilj |
|---|---|---|---|
| Prosečan životni vek grane | | < 1 min | < 1 dan |
| Prosečan diff po PR-u (linije) | | 28 | < 200 |
| Vreme od otvaranja PR-a do merge-a | | 25s | < 2h |
| Broj merge konflikata | | 0 | ~0 |
| Vreme rešavanja konflikata | | – | minuti |
| Učestalost merge-a u `main` (dnevno) | | 6 | ≥ 1 |
| MTTR za pokvaren `main` | | | < 10 min |
| Broj aktivnih grana u bilo kom trenutku | | 1 | ≤ broj ljudi |
