#!/bin/bash
set -euo pipefail

git checkout origin/master -- src
deno run --allow-read --allow-write=. rewrite.ts
deno fmt src

for f in patches/*.diff; do
  patch -p1 <"$f"
done
