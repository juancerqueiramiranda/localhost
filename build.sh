#!/bin/bash
# Sem NUVEM_URL e NUVEM_CHAVE o jogo sai sem conta, salvando só no navegador.
set -e
npx tsc -p .
npx esbuild src/main.ts --bundle --minify-syntax --minify-whitespace --format=iife --charset=utf8 --target=es2020 --outfile="${SAIDA:-public}/jogo.js" --log-level=warning \
  --define:NUVEM_URL="\"${NUVEM_URL:-}\"" --define:NUVEM_CHAVE="\"${NUVEM_CHAVE:-}\"" --define:NUVEM_ENTRADAS="\"${NUVEM_ENTRADAS:-google,email}\""
cp node_modules/phaser/dist/phaser-arcade-physics.min.js public/phaser.min.js
