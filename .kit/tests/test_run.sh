#!/usr/bin/env bash
source "$(dirname "$0")/lib/assert.sh"
source "$(dirname "$0")/lib/fixture.sh"

make_repo
cd "$REPO" || exit 1
mkdir -p apps/demo
cat > PROJECT.yaml <<'YAML'
schema_version: 1
project: { id: demo, name: Demo, mode: new, default_branch: main, staging_branch: staging }
toolkit: { kit_version: "1.0.0" }
apps:
  - id: demo
    path: apps/demo
    type: api
    status: active
    commands:
      install: "true"
      test: "echo ok-test"
      build: "true"
      where: "pwd"
      fail: "exit 3"
  - id: ghost
    path: apps/ghost
    type: web
    status: planned
    commands: { install: "true", test: "true", build: "true" }
YAML

assert_exit 2 "tanpa argumen → exit 2" -- scripts/run.sh
assert_contains "$OUT" "Pemakaian" "tanpa argumen menampilkan cara pakai"
assert_exit 2 "app tidak dikenal → exit 2" -- scripts/run.sh nope test
assert_contains "$OUT" "demo" "app tidak dikenal menampilkan daftar app"
assert_exit 2 "command tidak didefinisikan → exit 2" -- scripts/run.sh demo lint
assert_exit 0 "run.sh demo test sukses" -- scripts/run.sh demo test
assert_contains "$OUT" "ok-test" "output perintah test diteruskan"
assert_exit 0 "run.sh demo where sukses" -- scripts/run.sh demo where
assert_contains "$OUT" "$REPO/apps/demo" "perintah dijalankan dari apps[].path"
(cd apps/demo && scripts_out="$(../../scripts/run.sh demo where 2>&1)"; echo "$scripts_out") > /tmp/kit-run-sub.$$ 2>&1
assert_contains "$(cat /tmp/kit-run-sub.$$)" "$REPO/apps/demo" "bisa dipanggil dari subfolder"; rm -f /tmp/kit-run-sub.$$
assert_exit 3 "exit code perintah diteruskan" -- scripts/run.sh demo fail
assert_exit 2 "path app tidak ada → exit 2" -- scripts/run.sh ghost test
finish
