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

## Faza 3: konflikti, duga grana vs. trunk-based (2026-12-28)

Isti posao u oba eksperimenta (izmene su skripte, pa je kod identičan):
- **Dev A (refaktor):** `indexOf` helper; preimenovanje `title` → `text` svuda; CLI `switch` → tabela komandi
- **Dev B (5 funkcionalnosti):** `edit`, CLI `edit`, `priority`, CSV kolona `priority`, `clearDone` + CLI `clear`

### 3.1 Duga grana (lokalno, kontrolna grupa)
A je radio na `exp/long-refactor` (3 commit-a), a B je za to vreme ubacio 5 commit-a na trunk. Na kraju je A uradio merge.

| Fajl | Konflikti | Linije u konfliktu |
|---|---|---|
| `src/csv.js` | 1 | 2 |
| `src/index.js` | 1 | 29 |
| `src/todo.js` | 2 | 16 |
| `test/cli.test.js` | 1 | 8 |
| `test/csv.test.js` | 3 | 22 |
| `test/todo.test.js` | 2 | 27 |
| **Ukupno** | **10** | **104** |

- 6 od 6 fajlova koje su obojica menjala su u konfliktu.
- **Semantički konflikt koji git nije prijavio:** `edit()` (dev B) je spojen bez konflikta, ali i dalje koristi `title`, koje je dev A preimenovao u `text`. Posle merge-a bi `edit` upisivao u nepostojeće polje. Testovi dev B-a bi i dalje prolazili jer proveravaju `.title`.
- Merge je prekinut (`--abort`) posle merenja. Vreme ručnog rešavanja nije mereno.

### 3.2 Trunk-based (pravi PR-ovi u `main`)
U svakom paru oba developera krenu od istog `main`. Prvi spoji, drugi uradi `git rebase origin/main` pa spoji.

| Par | PR | Diff | Rebase |
|---|---|---|---|
| 1 | #13 A: `indexOf` helper | +8/-5 | nije potreban |
| 1 | #14 B: `edit()` | +17/-0 | 0 konflikata |
| 2 | #15 B: CLI `edit` | +9/-0 | nije potreban |
| 2 | #16 A: `title` → `text` | +41/-30 | 0 konflikata |
| 3 | #17 A: tabela komandi | +13/-24 | nije potreban |
| 3 | #18 B: `priority` | +12/-3 | 0 konflikata |
| 4 | #19 B: CSV `priority` | +10/-10 | nije potreban |
| 4 | #20 B: `clearDone` + `clear` | +15/-0 | 0 konflikata |

- **0 konflikata** u 4 rebase-a, i **0 semantičkih grešaka**. Pošto je `edit()` već bio u `main`, preimenovanje (#16) ga je obuhvatilo u istom PR-u, a tabela komandi (#17) je odmah uključila `edit`.
- Krajnji `main`: 21 test prolazi, a ručno isprobani `add`/`edit`/`done`/`export`/`clear` rade ispravno.

### Šta ovo (ne) dokazuje
- Prilagođavanje tuđem kodu u 3.2 urađeno je skriptama koje prepoznaju trenutno stanje (`title` ili `text`). Čovek bi to isto video jer je kod već u `main`, ali bi mu trebalo više vremena nego skripti.
- Konflikti nisu nestali, nego su postali sitni i rešavaju se odmah, dok je kontekst svež. U ovom slučaju ih git nije ni prijavio, jer se izmene nisu preklapale u istim linijama.

## Faza 4: release i hotfix (2026-12-28)

- **Release = tag.** `.github/workflows/release.yml` (#22) na push `v*` taga pokrene lint i testove i napravi GitHub release sa beleškama iz PR-ova. Ručni koraci: samo `git tag` i `git push`.
- **v0.1.0** je objavljen sa namernim bugom (#23): `clearDone` je čuvao završene stavke. Svih 21 test je prošao, jer je test proveravao samo *broj* stavki.
- Posle release-a je `main` dobio nedovršenu komandu `search` iza flaga (#24), pa `main` više nije bio spreman za objavljivanje kao hotfix.
- **Hotfix tok:**
  1. Popravka i jači test prvo u `main` (#25). Novi test pada na starom kodu.
  2. `release/0.1` napravljen od taga `v0.1.0`, `cherry-pick -x` popravke, PR #26 u `release/0.1`, CI zelen.
  3. Tag **v0.1.1** na `release/0.1`, pa automatski release. Beleške sadrže samo #26.
  4. `release/0.1` obrisan (tag čuva stanje). **Nema vraćanja izmena nazad u `main`**, jer je popravka već tamo.
- Provereno: `v0.1.1` ne sadrži `search`, a `clear` čuva nezavršene stavke.

Alternativa koja je u trunk-based češća: **roll forward**, tj. popravka u `main` i odmah nov release iz `main`. To je moguće kad je sve nedovršeno iza flaga (ovde bi i `search` bio isključen), pa release grana uopšte nije potrebna.

## Faza 5: pokvaren `main` i stacked PR-ovi (2026-12-28)

### 5.1 Pokvaren `main` (MTTR)
Zaštita grane ne pušta crven PR u `main`, pa je simulirana „vremenska bomba“: registar flag-ova sa testom koji pada kad flagu istekne rok (#28). Rok je namerno bio 2 min posle otvaranja PR-a.

| Vreme (UTC) | Događaj |
|---|---|
| 19:34:04 | rok za flag `search` ističe |
| 19:34:15 | #28 spojen (CI u PR-u je bio zelen pre isteka roka) |
| 19:34:31 | **CI na `main` crven** |
| ~19:34:40 | otvoren nepovezan PR #29 (README) → **i on pada**, jer crven `main` blokira sve |
| 19:35:21 | revert #30 spojen |
| 19:35:38 | **CI na `main` zelen** |
| posle | #29 rebase → zelen → spojen. #31 vraća registar sa realnim rokom (2027-03-31) |

- **MTTR: 67s** od crvenog do zelenog CI-a (cilj < 10 min). Od merge-a do oporavka: 83s.
- Pouka: prvo revert, pa onda prava popravka. Testovi koji zavise od vremena ili okruženja mogu proći u PR-u, a pasti na `main`.

### 5.2 Stacked PR-ovi
- #32 (store `search`) → `main`, a #33 (CLI koristi `store.search`) → `feat/search-store`.
- **Zamka:** `gh pr merge 32 --squash --delete-branch` je obrisao baznu granu pre nego što je GitHub prebacio #33 na `main`, pa je GitHub **zatvorio #33**.
- Oporavak: `git rebase --onto origin/main <stari commit koraka 1>` (0 konflikata), pa nov PR #34.
- Pravilo: pre merge-a donjeg PR-a prebaci gornji na `main` (`gh pr edit 33 --base main`). Druga opcija je da baznu granu obriše GitHub-ovo „auto-delete“ podešavanje, koje prebacuje zavisne PR-ove.

## Faza 6: ukupno (2026-12-28, 18:55–19:39 UTC)

| | |
|---|---|
| PR-ova | 34 (33 spojena, 1 zatvoren: #33, zamka sa stacked PR-om) |
| Diff po PR-u | prosek 21 linija, medijana 18, max 71 |
| Otvaranje → merge | prosek 29s, medijana 23s, max 127s (#28, namerno čekanje) |
| CI | 68 pokretanja, prosek 16s; 3 crvena (prvi bootstrap, vremenska bomba na `main`, blokiran #29) |
| Release-ovi | v0.1.0, v0.1.1 (hotfix preko `release/0.1` + cherry-pick) |
| Grane na kraju | samo `main` |

## Zbirna tabela

| Metrika | Duga grana (Faza 3.1) | Trunk-based | Cilj |
|---|---|---|---|
| Prosečan životni vek grane | ceo posao (3 commit-a A, 5 B) | ~30s (prosek otvaranje → merge) | < 1 dan |
| Prosečan diff po PR-u (linije) | 103 (A) / 78 (B) ukupno | 21 | < 200 |
| Vreme od otvaranja PR-a do merge-a | – | 29s prosek | < 2h |
| Broj merge konflikata | 10 (104 linije) + 1 semantički | 0 | ~0 |
| Vreme rešavanja konflikata | nije mereno (merge prekinut) | – | minuti |
| Merge-ova u `main` | 1 veliki na kraju | 33 za ~45 min | ≥ 1 dnevno |
| MTTR za pokvaren `main` | – | 67s | < 10 min |
| Broj aktivnih grana u bilo kom trenutku | 3 (`main` + 2 duge) | 1–3 (kratko) | ≤ broj ljudi |

Napomena: sve PR-ove su napravile skripte, bez ljudskog review-a. U pravom timu vremena bi bila duža (minuti do sati), ali odnos između dugih grana i trunk-based-a ostaje isti.
