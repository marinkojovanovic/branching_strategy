# Plan: testiranje Trunk-Based (lean) branching strategije

Repo: `github.com/marinkojovanovic/branching_strategy`
Trenutno stanje: grane `main` i `develop`, samo `README.md`.

Cilj: na malom, ali stvarnom projektu proći kroz svakodnevni rad po trunk-based modelu
i **izmeriti** njegove benefite u odnosu na klasični `develop`/GitFlow pristup.

---

## Osnovna pravila koja testiramo

1. **Jedan trunk**: `main` je jedina dugotrajna grana i uvek je spremna za deploy.
2. **Kratke grane**: feature grana živi najviše 1–2 dana i ima mali diff (cilj < 200 linija).
3. **Često integrisanje**: barem jedan merge u `main` dnevno.
4. **CI je čuvar**: ništa ne ulazi u `main` bez zelenog build-a i testova.
5. **Feature flags** umesto dugih grana: nedovršen kod ulazi u `main`, ali je isključen.
6. **Release iz trunk-a**: release je tag (`v1.2.0`) na `main`. Ako baš treba, pravi se kratka `release/x.y` grana samo za hotfix.
7. **Linearna istorija**: squash merge, bez merge commit-a.

---

## Faza 0: Priprema repoa (~1h)

### 0.1 Mini aplikacija za eksperiment
Treba nam nešto što ima kod i testove. Predlog: mali Node.js (ili Python) CLI/API, npr. "todo" servis:
```
src/
  index.js        # entry point
  todo.js         # logika
  flags.js        # feature flag helper
test/
  todo.test.js
package.json
```

### 0.2 CI (GitHub Actions)
`.github/workflows/ci.yml` koji se pokreće na `pull_request` i `push` na `main`:
- install, lint, test
- treba da traje < 5 min (brz feedback je preduslov za trunk-based)

### 0.3 Zaštita `main` grane
```bash
gh api -X PUT repos/marinkojovanovic/branching_strategy/branches/main/protection \
  --input - <<'EOF'
{
  "required_status_checks": { "strict": true, "contexts": ["ci"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "required_linear_history": true
}
EOF
```
U podešavanjima repoa:
- uključi samo **Squash merging**, isključi merge commit i rebase merge
- uključi **Automatically delete head branches**

### 0.4 Ukidanje `develop` grane
U trunk-based modelu `develop` nije potreban.
```bash
git checkout main && git merge --ff-only develop   # ako ima razlika
git push origin --delete develop
git branch -d develop
```
Postavi `main` kao default granu na GitHub-u (ako već nije).

**Kriterijum uspeha:** postoji samo `main`, CI radi, direktan push na `main` je blokiran.

---

## Faza 1: Svakodnevni ciklus, kratke grane (benefit: brza integracija)

### Vežba 1.1: Mala izmena za < 1h
```bash
git checkout main && git pull
git checkout -b feat/add-todo
# ... mala izmena + test ...
git commit -am "feat: add todo item"
git push -u origin feat/add-todo
gh pr create --fill
gh pr merge --squash --auto
```
**Meri:** vreme od prvog commit-a do merge-a u `main`.

### Vežba 1.2: 5 malih PR-ova u jednom danu
Podeli jednu veću funkcionalnost (npr. "list, complete, delete todo") na 5 PR-ova, svaki < 100 linija.
**Meri:** prosečan diff po PR-u, vreme review-a, broj konflikata.

**Benefit koji proveravamo:** mali PR-ovi se brže pregledaju i ređe imaju konflikte.

---

## Faza 2: Feature flags (benefit: deploy ≠ release)

### Vežba 2.1: Nedovršena funkcionalnost u `main`
- Napravi `flags.js` (čita iz env varijabli ili `flags.json`)
- Implementiraj "export to CSV" u 3 PR-a, sve iza flaga `FEATURE_CSV_EXPORT=false`
- Svaki PR ide u `main` dok funkcionalnost još nije gotova

### Vežba 2.2: Uključivanje bez novog deploy-a
- Promeni flag na `true` (env/config) i proveri da funkcionalnost radi
- Vrati na `false` = trenutni "rollback" bez revert-a

### Vežba 2.3: Čišćenje flag-a
- Kad je funkcionalnost stabilna, ukloni flag i stari kod u posebnom PR-u
- Dodaj u `README` pravilo: svaki flag ima vlasnika i rok za brisanje

**Benefit koji proveravamo:** nema dugih feature grana, a nedovršen kod ne smeta korisnicima.

---

## Faza 3: Konflikti, poređenje sa dugom granom (benefit: manje merge pakla)

Simuliraj dva developera (dva lokalna klona ili dva worktree-a):
```bash
git worktree add ../bs-dev-a main
git worktree add ../bs-dev-b main
```

### Vežba 3.1: Dugotrajna grana (anti-pattern, kontrolna grupa)
- `dev-a` radi 3 "dana" (10+ commit-ova) na `feature/long-refactor` bez merge-a
- `dev-b` u međuvremenu merge-uje 5 malih PR-ova u `main`, u istim fajlovima
- Na kraju `dev-a` pokušava merge
**Meri:** broj konfliktnih fajlova/linija, vreme rešavanja.

### Vežba 3.2: Isti posao, trunk-based
- Isti refaktor, ali `dev-a` merge-uje mali korak svakog "dana" (po potrebi iza flaga)
- Pre svakog push-a: `git pull --rebase origin main`
**Meri:** isto kao 3.1 i uporedi.

**Benefit koji proveravamo:** česta integracija = mali, laki konflikti.

---

## Faza 4: Release i hotfix (benefit: jednostavan release proces)

### Vežba 4.1: Release kao tag
```bash
git checkout main && git pull
git tag -a v0.1.0 -m "Release 0.1.0"
git push origin v0.1.0
gh release create v0.1.0 --generate-notes
```
Opciono: workflow `release.yml` koji se pokreće na `push: tags: ['v*']`.

### Vežba 4.2: Hotfix
- Pronađi "bug" u `v0.1.0` (napravi ga namerno)
- Popravka ide **prvo u `main`** kroz običan PR
- Ako je `main` već otišao daleko: `git checkout -b release/0.1 v0.1.0`, `git cherry-pick <fix-sha>`, tag `v0.1.1`
- `release/0.1` se ne merge-uje nazad; obriše se ili ostane zamrznuta

**Benefit koji proveravamo:** nema "back-merge" plesa između `main`, `develop` i `release`.

---

## Faza 5: Pokvaren `main` (benefit: brzo otkrivanje i oporavak)

### Vežba 5.1: Namerno pokvari build
- Privremeno ublaži zaštitu ili merge-uj test koji je flaky
- Pravilo tima: **pokvaren `main` = prioritet #1**, popravka ili `git revert` u roku od 10 min
```bash
gh pr create --title "revert: <commit>" ...  # ili
git revert <sha> && (kroz PR)
```
**Meri:** MTTR (vreme od crvenog CI-a do zelenog).

### Vežba 5.2: Stacked PR-ovi (opciono)
Kad posao zavisi od nemerge-ovanog PR-a, napravi drugi PR na prvi (`--base feat/step-1`) i proveri kako GitHub prebacuje bazu posle squash-a.

---

## Faza 6: Metrike i zaključak

Vodi tabelu tokom eksperimenta (npr. u `METRICS.md`):

| Metrika | Duga grana (Faza 3.1) | Trunk-based | Cilj |
|---|---|---|---|
| Prosečan životni vek grane | | | < 1 dan |
| Prosečan diff po PR-u (linije) | | | < 200 |
| Vreme od otvaranja PR-a do merge-a | | | < 2h |
| Broj merge konflikata | | | ~0 |
| Vreme rešavanja konflikata | | | minuti |
| Učestalost merge-a u `main` (dnevno) | | | ≥ 1 |
| MTTR za pokvaren `main` | | | < 10 min |
| Broj aktivnih grana u bilo kom trenutku | | | ≤ broj ljudi |

Korisne komande za merenje:
```bash
# PR-ovi: vreme do merge-a i veličina
gh pr list --state merged --limit 50 \
  --json number,createdAt,mergedAt,additions,deletions

# Grane i njihova starost
git for-each-ref --sort=committerdate refs/remotes/ \
  --format='%(committerdate:relative)  %(refname:short)'

# Linearnost istorije
git log --oneline --graph main | head -30
```

Na kraju napiši u `README.md` kratko poglavlje **"Naša branching strategija"**:
pravila, naming konvencija grana (`feat/`, `fix/`, `chore/`), pravila za feature flag-ove i release proces.

---

## Redosled i procena vremena

| Faza | Trajanje |
|---|---|
| 0 Priprema | ~1h |
| 1 Kratke grane | ~1h |
| 2 Feature flags | ~2h |
| 3 Konflikti (poređenje) | ~2h |
| 4 Release/hotfix | ~1h |
| 5 Pokvaren main | ~30 min |
| 6 Metrike i zaključak | ~1h |
