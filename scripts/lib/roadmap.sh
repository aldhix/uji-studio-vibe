#!/usr/bin/env bash
# Fungsi docs/ROADMAP.md. Di-source oleh resume.sh dan promote.sh.
# Baris fitur: | No | Fitur | Estimasi | Status | Branch |   (No diawali F, mis. F01, F01a)

ROADMAP_FILE="docs/ROADMAP.md"

# roadmap_rows [ref] → baris "no<TAB>fitur<TAB>estimasi<TAB>status<TAB>branch"
#   tanpa ref: file di working tree; dengan ref (mis. main): isi file di branch itu (git show).
roadmap_rows() {
  local parse='/^\|[[:space:]]*F[0-9]/ {
    for (i = 2; i <= 6; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", $i) }
    print $2 "\t" $3 "\t" $4 "\t" $5 "\t" $6 }'
  if [ -n "${1:-}" ]; then
    git show "$1:$ROADMAP_FILE" 2>/dev/null | awk -F'|' "$parse"
  else
    [ -f "$ROADMAP_FILE" ] || return 0
    awk -F'|' "$parse" "$ROADMAP_FILE"
  fi
}

# roadmap_has <ref> → 0 bila ROADMAP ada di branch itu.
roadmap_has() { git cat-file -e "$1:$ROADMAP_FILE" 2>/dev/null; }

# roadmap_set_status <mode> <nilai> <status-baru>
#   mode=branch : ubah baris dengan Branch = nilai
#   mode=status : ubah semua baris dengan Status = nilai
# Mengembalikan 0 bila file berubah.
roadmap_set_status() {
  [ -f "$ROADMAP_FILE" ] || return 1
  local tmp; tmp="$(mktemp)"
  awk -F'|' -v OFS='|' -v mode="$1" -v val="$2" -v new="$3" '
    /^\|[[:space:]]*F[0-9]/ {
      b = $6; s = $5; gsub(/^[[:space:]]+|[[:space:]]+$/, "", b); gsub(/^[[:space:]]+|[[:space:]]+$/, "", s)
      if ((mode == "branch" && b == val) || (mode == "status" && s == val)) { $5 = " " new " " }
    } { print }' "$ROADMAP_FILE" > "$tmp"
  if cmp -s "$tmp" "$ROADMAP_FILE"; then rm -f "$tmp"; return 1; fi
  cat "$tmp" > "$ROADMAP_FILE"; rm -f "$tmp"; return 0
}

# roadmap_take_rows <ref> <branch> → baris dengan Branch = <branch> di <ref> menggantikan baris No yang
# sama di file kerja; baris yang belum ada ditambahkan setelah baris fitur terakhir. Dipakai promote.sh
# saat ROADMAP bentrok: versi staging dipakai, lalu baris milik branch fitur diambil dari branch itu.
roadmap_take_rows() {
  [ -f "$ROADMAP_FILE" ] || return 1
  local rows tmp
  rows="$(git show "$1:$ROADMAP_FILE" 2>/dev/null | awk -F'|' -v b="$2" '/^\|[[:space:]]*F[0-9]/ {
    x = $6; gsub(/^[[:space:]]+|[[:space:]]+$/, "", x); if (x == b) print }')"
  [ -n "$rows" ] || return 0
  tmp="$(mktemp)"
  awk -F'|' '
    function key(s,  k) { k = s; gsub(/^[[:space:]]+|[[:space:]]+$/, "", k); return k }
    NR == FNR { k = key($2); m[k] = $0; o[++n] = k; next }
    /^\|[[:space:]]*F[0-9]/ { last = FNR; k = key($2); if (k in m) { $0 = m[k]; delete m[k] } }
    { line[FNR] = $0; total = FNR }
    END {
      if (!last) last = total
      for (i = 1; i <= total; i++) {
        print line[i]
        if (i == last) for (j = 1; j <= n; j++) if (o[j] in m) print m[o[j]]
      }
    }' <(printf '%s\n' "$rows") "$ROADMAP_FILE" > "$tmp"
  cat "$tmp" > "$ROADMAP_FILE"; rm -f "$tmp"
}
