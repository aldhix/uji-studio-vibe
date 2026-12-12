#!/usr/bin/env bash
source "$(dirname "$0")/lib/assert.sh"
source "$(dirname "$0")/lib/fixture.sh"

make_repo
cd "$REPO" || exit 1
assert_exit 0 "resume di repo baru sukses" -- scripts/resume.sh
assert_contains "$OUT" "Branch" "menampilkan branch"
assert_contains "$OUT" "BELUM" "hooks belum terpasang dilaporkan"

scripts/install-hooks.sh >/dev/null
git checkout -q -b feat/login
echo 1 > a.txt; scripts/save.sh "langkah satu" "langkah dua: validasi" >/dev/null
echo 2 > b.txt; scripts/save.sh "langkah dua" "langkah tiga: tombol" >/dev/null
echo draft > c.txt
assert_exit 0 "resume di branch kerja sukses" -- scripts/resume.sh
assert_contains "$OUT" "feat/login" "nama branch"
assert_contains "$OUT" "2 commit" "jumlah commit di depan main"
assert_contains "$OUT" "langkah tiga: tombol" "langkah berikutnya dari commit terakhir"
assert_not_contains "$OUT" "langkah dua: validasi" "trailer lama tidak ditampilkan"
assert_contains "$OUT" "c.txt" "file belum di-commit ditampilkan"
assert_contains "$OUT" "JANGAN" "peringatan jangan menghapus"
assert_contains "$OUT" "OK" "hooks terpasang"
lines="$(printf '%s\n' "$OUT" | wc -l)"
[ "$lines" -le 15 ] && pass "ringkasan pendek ($lines baris)" || fail "ringkasan terlalu panjang ($lines baris)"

git checkout -q -- . 2>/dev/null; rm -f c.txt
git checkout -q main
assert_exit 0 "resume di main sukses" -- scripts/resume.sh
assert_contains "$OUT" "feat/login" "branch kerja lain ditampilkan saat di main"

# Di branch ter-deploy: langkah berikutnya dari commit terakhir (mis. setelah promote).
git commit -q --allow-empty -m "merge: x ke main" --trailer "Next: UAT di staging, lalu ketik rilis"
assert_exit 0 "resume di main setelah promote" -- scripts/resume.sh
assert_contains "$OUT" "Langkah berikutnya: UAT di staging, lalu ketik rilis" "langkah berikutnya terbaru"
git branch -f production HEAD
assert_exit 0 "resume di main setelah rilis" -- scripts/resume.sh
assert_contains "$OUT" "Langkah berikutnya: sudah rilis, ketik: fitur berikutnya" "setelah rilis tidak lagi menyuruh rilis"
git branch -D -q production
assert_contains "$(scripts/resume.sh | head -1)" "Lean Vibe Kit v$(cat scripts/VERSION)" "baris pertama resume menampilkan versi kit"
# ROADMAP dibaca dari branch staging; branch fitur yang sudah dipromosikan dilaporkan.
make_repo; cd "$REPO" || exit 1
printf '| F01 | Auth | 2 jam | belum | - |\n| F02 | Layout | 1 jam | belum | - |\n' >> docs/ROADMAP.md
git commit -qam roadmap
git checkout -q -b feat/F01-auth
sed -i 's/| F01 | Auth | 2 jam | belum | - |/| F01 | Auth | 2 jam | sedang | feat\/F01-auth |/' docs/ROADMAP.md
echo a > a.txt; git add -A; git commit -qm "F01 mulai"
assert_exit 0 "resume di branch fitur aktif" -- scripts/resume.sh
assert_contains "$OUT" "Fitur aktif: F01 Auth (sedang)" "status branch aktif dari working tree"
assert_contains "$OUT" "Fitur berikutnya: F02 Layout (1 jam) (ROADMAP di main)" "fitur berikutnya dari ROADMAP staging"
sed -i 's/| sedang |/| UAT lokal |/' docs/ROADMAP.md; git commit -qam "F01 UAT lokal"
scripts/promote.sh staging >/dev/null 2>&1
assert_exit 0 "resume di branch fitur yang sudah dipromosikan" -- scripts/resume.sh
assert_contains "$OUT" "sudah di staging, mulai fitur berikutnya dari main" "branch lama dilaporkan sudah di staging"
assert_contains "$OUT" "Fitur aktif: -" "fitur di staging tidak dihitung aktif"
assert_contains "$OUT" "Di staging, tunggu rilis: F01" "status dari staging, bukan UAT lokal basi"
assert_not_contains "$OUT" "UAT lokal" "ROADMAP basi di branch fitur tidak dipakai"
git checkout -q -b feat/F02-layout main
assert_exit 0 "resume di branch baru (0 commit)" -- scripts/resume.sh
assert_not_contains "$OUT" "sudah di staging" "branch baru tanpa commit tidak dianggap sudah di-merge"
sed -i 's/| F02 | Layout | 1 jam | belum | - |/| F02 | Layout | 1 jam | sedang | feat\/F02-layout |/' docs/ROADMAP.md
echo b > b.txt; git add -A; git commit -qm "F02 mulai"
assert_exit 0 "resume: fitur lama di staging + fitur baru sedang" -- scripts/resume.sh
assert_contains "$OUT" "Fitur aktif: F02 Layout (sedang)" "fitur aktif = sedang, bukan baris staging pertama"
assert_contains "$OUT" "Di staging, tunggu rilis: F01" "fitur staging tetap dilaporkan"
# v1.4.4: fitur Kelola: menunggu `MVP oke` di KEPUTUSAN.
make_repo; cd "$REPO" || exit 1
printf '| F01 | MVP: Absen | 1 jam | staging | - |\n| F02 | Kelola: Kelas | 1 jam | belum | - |\n' >> docs/ROADMAP.md
git commit -qam roadmap
assert_exit 0 "resume dengan fitur Kelola berikutnya" -- scripts/resume.sh
assert_contains "$OUT" "F02 Kelola: Kelas (1 jam) (tunggu owner ketik MVP oke)" "Kelola menunggu MVP oke"
echo "- MVP oke 2026-12-07: lanjut fitur Kelola." >> docs/KEPUTUSAN.md; git commit -qam kep
assert_exit 0 "resume setelah MVP oke" -- scripts/resume.sh
assert_not_contains "$OUT" "tunggu owner ketik MVP oke" "setelah MVP oke tidak menunggu lagi"
finish
