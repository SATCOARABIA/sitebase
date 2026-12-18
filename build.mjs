import { build } from 'esbuild';
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
await build({ entryPoints: ['src/app.jsx'], bundle: true, minify: true, outdir: 'dist', entryNames: 'app', loader: { '.js': 'jsx' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, target: ['es2019'] });
const v = Date.now().toString(36);
writeFileSync('dist/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SiteBase</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="./app.css?v=${v}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%232558D6'/%3E%3Cpath d='M8 23V14l8-6 8 6v9' fill='none' stroke='white' stroke-width='2.5'/%3E%3C/svg%3E">
</head><body><div id="root"></div><script src="./app.js?v=${v}"></script></body></html>`);
console.log('built', v);
