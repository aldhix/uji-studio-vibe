#!/usr/bin/env bash
# Fungsi bersama untuk skrip kit. Di-source, bukan dijalankan langsung.

YQ="${KIT_YQ:-yq}"

info() { printf '%s\n' "$*"; }
warn() { printf 'PERINGATAN: %s\n' "$*" >&2; }
die()  { local code="${2:-1}"; printf 'GAGAL: %s\n' "$1" >&2; exit "$code"; }

# Root repository Git tempat skrip dijalankan.
kit_root() {
  git rev-parse --show-toplevel 2>/dev/null || die "bukan di dalam repository Git" 2
}

# require_cmd <nama> <petunjuk-install>
require_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "'$1' tidak ditemukan. $2" 2
}

YQ_INSTALL_HINT="Pasang yq v4 (mikefarah), mis.: sudo wget -qO /usr/local/bin/yq https://github.com/mikefarah/yq/releases/latest/download/yq_linux_amd64 && sudo chmod +x /usr/local/bin/yq (lihat docs/kit/KIT-GUIDE.md)."

# Mengembalikan 0 bila $YQ adalah yq v4 versi Go (mikefarah).
is_yq_v4() {
  command -v "$YQ" >/dev/null 2>&1 || return 1
  local v
  v="$("$YQ" --version 2>&1)" || return 1
  case "$v" in *mikefarah*"version v4."*|*"version v4."*) return 0 ;; *) return 1 ;; esac
}

require_yq_v4() {
  if ! command -v "$YQ" >/dev/null 2>&1; then
    die "yq tidak ditemukan. $YQ_INSTALL_HINT" 2
  fi
  if ! is_yq_v4; then
    die "yq yang terpasang bukan yq v4 (mikefarah); kemungkinan versi Python. $YQ_INSTALL_HINT" 2
  fi
}

# Versi kit yang benar-benar terpasang (file scripts/VERSION ikut tersalin saat upgrade).
kit_file_version() {
  local f; f="$(dirname "${BASH_SOURCE[0]}")/../VERSION"
  [ -f "$f" ] && tr -d '[:space:]' < "$f" || echo "?"
}

current_branch() {
  git symbolic-ref --quiet --short HEAD 2>/dev/null || echo ""
}

# Branch production dari PROJECT.yaml (project.default_branch); fallback "production".
default_branch() {
  local root b=""
  root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo production; return; }
  if [ -f "$root/PROJECT.yaml" ] && is_yq_v4; then
    b="$("$YQ" '.project.default_branch // ""' "$root/PROJECT.yaml" 2>/dev/null)"
  fi
  [ -n "$b" ] && [ "$b" != "null" ] && echo "$b" || echo production
}

# Branch staging dari PROJECT.yaml (project.staging_branch); fallback "main".
# Branch fitur dibuat dari sini.
staging_branch() {
  local root b=""
  root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo main; return; }
  if [ -f "$root/PROJECT.yaml" ] && is_yq_v4; then
    b="$("$YQ" '.project.staging_branch // ""' "$root/PROJECT.yaml" 2>/dev/null)"
  fi
  [ -n "$b" ] && [ "$b" != "null" ] && echo "$b" || echo main
}

# Branch yang ter-deploy otomatis (staging dan production): AI tidak commit langsung di sini.
is_protected_branch() {
  [ "$1" = "$(default_branch)" ] || [ "$1" = "$(staging_branch)" ]
}

# overlap_report <branch> <base> → baris "file<TAB>branch-lain": file yang diubah <branch> dan juga
# diubah branch kerja lain yang belum di-merge ke <base>. Risiko konflik saat promosi. ROADMAP diabaikan.
overlap_report() {
  local me="$1" base="$2" mine b
  git rev-parse -q --verify "$base" >/dev/null || return 0
  mine="$(git diff --name-only "$base...$me" 2>/dev/null | grep -vx 'docs/ROADMAP.md')"
  [ -n "$mine" ] || return 0
  git for-each-ref --format='%(refname:short)' refs/heads | while IFS= read -r b; do
    [ "$b" = "$me" ] && continue
    is_protected_branch "$b" && continue
    [ "$(git rev-list --count "$base..$b" 2>/dev/null || echo 0)" -gt 0 ] || continue
    git diff --name-only "$base...$b" 2>/dev/null | grep -Fxf <(printf '%s\n' "$mine") | sed "s|\$|	$b|"
  done
}

# overlap_print <laporan> → WARN siap baca untuk owner (dipakai promote.sh dan preflight.sh).
overlap_print() {
  [ -n "$1" ] || return 0
  printf '%s\n' "$1" | awk -F'\t' '{printf "  WARN  %s juga diubah di %s (belum di staging)\n", $1, $2}'
  info "        Saran: promosikan satu per satu. Setelah yang ini di staging, branch lain di-UAT lokal ulang;"
  info "        bila 'ke staging' melaporkan konflik, selesaikan di branch itu."
}

# Test UI (Playwright): 0 bila browser Chromium untuk app di folder $1 sudah terpasang.
# LEAN_E2E_READY=1/0 memaksa hasil (hanya untuk test kit).
PLAYWRIGHT_HINT="Pasang browser sekali (owner) di folder app: VPS: npx playwright install --with-deps chromium · Windows (Git Bash): npx playwright install chromium (lihat docs/kit/KIT-GUIDE.md)"
playwright_ready() {
  case "${LEAN_E2E_READY:-}" in 1) return 0 ;; 0) return 1 ;; esac
  command -v node >/dev/null 2>&1 || return 1
  (cd "$1" && node -e "const fs=require('fs');const {chromium}=require('@playwright/test');process.exit(fs.existsSync(chromium.executablePath())?0:1)") >/dev/null 2>&1
}
