# branching-strategy

Repozitorijum za definisanje i isprobavanje git branching strategije.
Plan eksperimenta je u [`PLAN.md`](PLAN.md), a rezultati u [`METRICS.md`](METRICS.md).

## Naša branching strategija: trunk-based

**Grane**
- `main` je jedina dugotrajna grana i uvek je spremna za release.
- Kratke grane od svežeg `main`: `feat/…`, `fix/…`, `refactor/…`, `chore/…`, `docs/…`, `ci/…`.
- Grana živi najviše 1–2 dana, a diff je ispod 200 linija. Veći posao se deli na više PR-ova ili ide iza feature flag-a.

**Integracija**
- Sve ide u `main` preko PR-a. Direktan push je blokiran, i za admine.
- Uslovi za merge: zelen `ci` check i grana ažurna sa `main` (`git pull --rebase origin main`).
- Samo squash merge (linearna istorija, 1 commit po PR-u). Grana se automatski briše posle merge-a.
- Poruke commit-a: [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:` …).

**Pokvaren `main`**
- Crven `main` je prioritet #1: revert u roku od 10 min, a prava popravka posle.

**Release**
- Release je tag `vX.Y.Z` na `main`. Workflow `release.yml` pokrene testove i napravi GitHub release.
- Hotfix: popravka prvo u `main`. Ako `main` nije spreman za release, napravi `release/X.Y` od taga, uradi `cherry-pick -x` popravke (preko PR-a), pa tag `vX.Y.Z+1`. Release grana se ne merge-uje nazad i briše se posle taga.
- Kad je sve nedovršeno iza flaga, bolje je **roll forward**: odmah nov release iz `main`.

**Stacked PR-ovi**
- Pre merge-a donjeg PR-a prebaci gornji na `main` (`gh pr edit <n> --base main`), pa ga posle squash-a prebaci sa `git rebase --onto origin/main <stari-commit>`.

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
- Svaki flag ima vlasnika i rok za brisanje u registru `FLAGS` u `src/flags.js`. Test `test/flag-expiry.test.js` pada kad rok istekne.
- Kad je funkcionalnost stabilna, flag i stara grana koda se brišu u posebnom PR-u.
- Aktivni flagovi:
  - `FEATURE_SEARCH`: komanda `search <upit>` (vlasnik: dev B, rok: 2027-03-31)
