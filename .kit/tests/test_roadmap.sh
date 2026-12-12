#!/usr/bin/env bash
# docs/ROADMAP.md: resume.sh menampilkan fitur aktif/berikutnya; promote.sh memperbarui status.
source "$(dirname "$0")/lib/assert.sh"
source "$(dirname "$0")/lib/fixture.sh"

make_repo
cd "$REPO" || exit 1
assert_exit 0 "template roadmap kosong → resume tetap sukses" -- scripts/resume.sh
assert_contains "$OUT" "Roadmap: kosong" "roadmap kosong dilaporkan"

cat >> docs/ROADMAP.md <<'T'
| F01 | Kategori | ±2 jam | sedang | feat/F01-kategori |
| F01a | Filter kategori | ±1 jam | belum | - |
| F02 | Laporan | ±3 jam | belum | - |
T
git add -A; git commit -qm roadmap
git checkout -q -b feat/F01-kategori
echo a > a.txt; git add a.txt; git commit -qm a
assert_exit 0 "resume dengan roadmap" -- scripts/resume.sh
assert_contains "$OUT" "Fitur aktif: F01 Kategori (sedang)" "fitur aktif"
assert_contains "$OUT" "Fitur berikutnya: F01a Filter kategori" "fitur berikutnya = baris belum teratas"

assert_exit 0 "ke staging" -- scripts/promote.sh staging
assert_contains "$(git show main:docs/ROADMAP.md)" "| F01 | Kategori | ±2 jam | staging | feat/F01-kategori |" "status staging di main"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F01a | Filter kategori | ±1 jam | belum | - |" "baris lain tidak berubah"
assert_eq "merge: feat/F01-kategori ke main" "$(git log -1 --format=%s main)" "satu commit merge (status ikut di dalamnya)"
assert_eq "" "$(git status --porcelain)" "working tree bersih"

assert_exit 0 "rilis" -- scripts/promote.sh production
assert_contains "$(git show production:docs/ROADMAP.md)" "| F01 | Kategori | ±2 jam | rilis | feat/F01-kategori |" "status rilis di production"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F01 | Kategori | ±2 jam | rilis | feat/F01-kategori |" "status rilis juga di main (v1.4.12)"
assert_eq "docs: status rilis" "$(git log -1 --format=%s main)" "commit status rilis di main"
assert_eq "" "$(git diff main production -- docs/ROADMAP.md)" "ROADMAP main = production"

# checkpoint di branch staging (main): hanya docs/ROADMAP.md yang boleh disimpan.
git checkout -q main
echo "| F03 | Ekspor | ±1 jam | belum | - |" >> docs/ROADMAP.md
assert_exit 0 "save di main: hanya ROADMAP → diizinkan" -- scripts/save.sh "roadmap" "fitur berikutnya"
assert_eq "docs: roadmap" "$(git log -1 --format=%s)" "commit docs roadmap"
echo x > lain.txt
assert_exit 2 "save di main: file lain → ditolak" -- scripts/save.sh "campur"
rm lain.txt
git checkout -q production
echo "| F04 | X | ±1 jam | belum | - |" >> docs/ROADMAP.md
assert_exit 2 "save di production: ROADMAP pun ditolak" -- scripts/save.sh "roadmap"
git checkout -q -- docs/ROADMAP.md

# docs/KEPUTUSAN.md: boleh disimpan di branch staging.
git checkout -q main
echo "- 2026-12-05: UAT lokal selalu pakai scripts/dev.sh" >> docs/KEPUTUSAN.md
assert_exit 0 "save di main: hanya KEPUTUSAN → diizinkan" -- scripts/save.sh "keputusan dev.sh"
# Fitur berkelompok (v1.3.0): beberapa baris memakai satu branch → promote memindahkan semuanya.
git checkout -q main
printf '%s\n' "| F05 | Siswa | ±30 mnt | sedang | feat/F05-F06-data |" "| F06 | Jurusan | ±30 mnt | sedang | feat/F05-F06-data |" >> docs/ROADMAP.md
scripts/save.sh "roadmap kelompok" >/dev/null 2>&1
git checkout -q -b feat/F05-F06-data
echo s > siswa.txt; git add siswa.txt; git commit -qm "F05"
echo j > jurusan.txt; git add jurusan.txt; git commit -qm "F06"
assert_exit 0 "resume kelompok" -- scripts/resume.sh
assert_contains "$OUT" "Fitur aktif: F05 Siswa (sedang)" "kelompok: fitur aktif terbaca"
assert_exit 0 "ke staging (kelompok)" -- scripts/promote.sh staging
assert_contains "$(git show main:docs/ROADMAP.md)" "| F05 | Siswa | ±30 mnt | staging | feat/F05-F06-data |" "kelompok: F05 staging"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F06 | Jurusan | ±30 mnt | staging | feat/F05-F06-data |" "kelompok: F06 staging"

# v1.4.12: rilis ke-2 tidak bentrok + ROADMAP bentrok (baris bersebelahan) diselesaikan otomatis.
make_repo; cd "$REPO" || exit 1
ORIGIN="$(mktemp -d)"; FIXTURE_DIRS+=("$ORIGIN"); git init -q --bare "$ORIGIN"; git remote add origin "$ORIGIN"
printf '%s\n' "| F01 | A | 1 | belum | - |" "| F02 | B | 1 | belum | - |" "| F03 | C | 1 | belum | - |" >> docs/ROADMAP.md
git add -A; git commit -qm roadmap; git push -q origin main 2>/dev/null
row() { sed -i "s#^| $1 |\(.*\)| [^|]* | [^|]* |\$#| $1 |\1| $2 | $3 |#" docs/ROADMAP.md; }
fitur() { git checkout -q -b "$2" main; row "$1" sedang "$2"; echo "$1" > "$1.txt"; git add -A; git commit -qm "$1"; }
fitur F01 feat/F01-a; scripts/promote.sh staging >/dev/null 2>&1; git push -q origin main 2>/dev/null
scripts/promote.sh production >/dev/null 2>&1; git push -q origin main production 2>/dev/null
fitur F02 feat/F02-b; scripts/promote.sh staging >/dev/null 2>&1; git push -q origin main 2>/dev/null
assert_exit 0 "rilis ke-2 tanpa konflik ROADMAP" -- scripts/promote.sh production
assert_contains "$OUT" "git push origin main" "rilis: perintah push main (status rilis)"
assert_contains "$OUT" "git push origin production" "rilis: perintah push production"
assert_contains "$(git show production:docs/ROADMAP.md)" "| F02 | B | 1 | rilis | feat/F02-b |" "F02 rilis di production"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F02 | B | 1 | rilis | feat/F02-b |" "F02 rilis di main"
git push -q origin main production 2>/dev/null
fitur F03 feat/F03-c
git checkout -q main; echo "| F04 | D | 1 | belum | - |" >> docs/ROADMAP.md; scripts/save.sh "roadmap F04" >/dev/null 2>&1
git checkout -q feat/F03-c; row F03 "UAT lokal" feat/F03-c; git commit -qam uat
assert_exit 0 "ke staging: ROADMAP bentrok → diselesaikan otomatis" -- scripts/promote.sh staging
assert_contains "$OUT" "diselesaikan otomatis" "pesan bentrok ROADMAP"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F03 | C | 1 | staging | feat/F03-c |" "baris fitur ikut + status staging"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F04 | D | 1 | belum | - |" "baris baru di main tetap ada"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F02 | B | 1 | rilis | feat/F02-b |" "baris lain tidak berubah"
assert_eq "" "$(git status --porcelain)" "working tree bersih"
finish
