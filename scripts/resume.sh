#!/usr/bin/env bash
# Ringkasan posisi kerja dari Git (tanpa dokumen yang ditulis AI). Output sengaja pendek
# supaya hemat kuota saat dibaca Claude di awal sesi.
# Pemakaian: scripts/resume.sh
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib/common.sh"
source "$(dirname "${BASH_SOURCE[0]}")/lib/roadmap.sh"
ROOT="$(kit_root)"; cd "$ROOT"
main="$(staging_branch)"  # branch fitur dibuat dari staging
git rev-parse -q --verify "$main" >/dev/null || main="$(default_branch)"
branch="$(current_branch)"; merged=0

echo "== Posisi kerja (dari Git) · Lean Vibe Kit v$(kit_file_version) =="
if [ -z "$branch" ]; then
  echo "Branch : (detached HEAD $(git rev-parse --short HEAD 2>/dev/null))"
elif is_protected_branch "$branch"; then
  echo "Branch : $branch (ter-deploy; jangan commit di sini, buat branch kerja)"
  last_next="$(git log -1 --format='%(trailers:key=Next,valueonly)' | sed '/^[[:space:]]*$/d' | head -1)"
  # Staging sudah masuk production (rilis) → langkah lama "ketik rilis" sudah basi.
  prodb="$(default_branch)"
  if [ "$branch" != "$prodb" ] && git rev-parse -q --verify "$prodb" >/dev/null && \
     git merge-base --is-ancestor HEAD "$prodb" 2>/dev/null; then last_next="sudah rilis, ketik: fitur berikutnya"; fi
  [ -n "$last_next" ] && echo "Langkah berikutnya: $last_next"
  others=""
  while IFS= read -r b; do
    [ -z "$b" ] || is_protected_branch "$b" && continue
    n="$(git rev-list --count "$main..$b" 2>/dev/null || echo 0)"
    [ "$n" -gt 0 ] && others="$others  $b ($n commit belum di $main)\n"
  done < <(git for-each-ref --format='%(refname:short)' refs/heads | head -20)
  [ -n "$others" ] && { echo "Branch kerja lain:"; printf '%b' "$others" | head -3; }
else
  base="$main"; git rev-parse -q --verify "$main" >/dev/null || base=""
  if [ -n "$base" ]; then
    n="$(git rev-list --count "$base..HEAD")"
    # Sudah dipromosikan: tidak ada commit baru dan staging punya commit merge branch ini
    # (atau ROADMAP di staging berstatus staging/rilis untuk branch ini).
    if [ "$n" -eq 0 ] && { git log --format=%s "$base" | grep -qxF "merge: $branch ke $main" || \
         roadmap_rows "$base" | awk -F'\t' -v b="$branch" '$5 == b && ($4 == "staging" || $4 == "rilis") {f=1} END {exit !f}'; }; then
      merged=1
      echo "Branch : $branch (sudah di-merge ke $main)"
      echo "Langkah berikutnya: sudah di staging, mulai fitur berikutnya dari $main (git checkout $main)"
    else
      echo "Branch : $branch ($n commit di depan $main)"
      next="$(git log "$base..HEAD" --format='%(trailers:key=Next,valueonly)' | sed '/^[[:space:]]*$/d' | head -1)"
      echo "Langkah berikutnya: ${next:--}"
      [ "$n" -gt 0 ] && { echo "Commit terakhir:"; git log "$base..HEAD" -3 --format='  %h %s'; }
    fi
  else
    echo "Branch : $branch"
  fi
fi

# Roadmap: fitur aktif + berikutnya. Sumber = docs/ROADMAP.md di branch staging (status setelah
# promote tercatat di sana), ditimpa baris branch fitur aktif yang belum di-merge (status `sedang`/`UAT lokal`).
src=""; roadmap_has "$main" && src="$main"
if [ -n "$src" ] || [ -f "$ROADMAP_FILE" ]; then
  rows="$(roadmap_rows "$src")"
  if [ -n "$src" ] && [ -n "$branch" ] && [ "$merged" = 0 ] && ! is_protected_branch "$branch"; then
    mine="$(roadmap_rows | awk -F'\t' -v b="$branch" '$5 == b')"
    [ -n "$mine" ] && rows="$(awk -F'\t' 'NR == FNR {m[$1] = $0; next} ($1 in m) {print m[$1]; delete m[$1]; next} {print}
      END {for (k in m) print m[k]}' <(printf '%s\n' "$mine") <(printf '%s\n' "$rows"))"
  fi
  prod="$(default_branch)"; active=""; nextf=""; waiting=""
  while IFS=$'\t' read -r no name est st br; do
    [ -z "$no" ] && continue
    # Branch sudah ada di production → anggap rilis.
    if [ "$st" = staging ] && [ -n "$br" ] && [ "$br" != "-" ] && \
       git merge-base --is-ancestor "$br" "$prod" 2>/dev/null; then st=rilis; fi
    case "$st" in
      sedang|"UAT lokal") [ -z "$active" ] && active="$no $name ($st)" ;;
      staging) waiting="${waiting:+$waiting, }$no" ;;
      belum) [ -z "$nextf" ] && nextf="$no $name ($est)" ;;
    esac
  done <<< "$rows"
  if [ -z "$rows" ]; then
    echo "Roadmap: kosong — isi docs/ROADMAP.md dari analisis PRD/ide"
  else
    echo "Fitur aktif: ${active:--}"
    [ -n "$waiting" ] && echo "Di staging, tunggu rilis: $waiting"
    # MVP dulu (v1.4.2): fitur Kelola: menunggu owner ketik `MVP oke` (dicatat di KEPUTUSAN).
    case "$nextf" in "F"*" Kelola:"*)
      kep="$( { [ -n "$src" ] && git show "$src:docs/KEPUTUSAN.md" 2>/dev/null; cat docs/KEPUTUSAN.md 2>/dev/null; } )"
      grep -qi "MVP oke" <<< "$kep" || nextf="$nextf (tunggu owner ketik MVP oke)" ;;
    esac
    echo "Fitur berikutnya: ${nextf:--}${src:+ (ROADMAP di $src)}"
  fi
fi

changes="$(git status --porcelain)"
if [ -n "$changes" ]; then
  c="$(printf '%s\n' "$changes" | wc -l | tr -d ' ')"
  echo "Belum di-commit ($c file) — JANGAN dihapus; lanjutkan lalu simpan dengan scripts/save.sh:"
  printf '%s\n' "$changes" | head -5 | sed 's/^/  /'
  [ "$c" -gt 5 ] && echo "  … dan $((c - 5)) file lain"
fi

if [ "$(git config core.hooksPath || true)" = ".githooks" ]; then echo "Hooks  : OK"
else echo "Hooks  : BELUM terpasang — minta owner menjalankan scripts/install-hooks.sh"; fi
