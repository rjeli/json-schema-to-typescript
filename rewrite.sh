#!/bin/bash
set -euo pipefail

git checkout origin/master -- src
deno run --allow-read --allow-write=. rewrite.ts
deno fmt src

# patch -p1 <patch.diff
