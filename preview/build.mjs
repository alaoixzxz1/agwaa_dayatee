import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const shim = (p) => path.join(root, 'preview/shims', p);
const common = { bundle: true, minify: true, absWorkingDir: root, write: false, logLevel: 'warning' };
const js = await build({
  ...common, entryPoints: ['preview/entry.js'], format: 'iife', target: 'es2020', jsx: 'automatic',
  loader: { '.js': 'jsx', '.webp': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"' },
  alias: { 'next/link': shim('link.js'), 'next/navigation': shim('navigation.js'), '@': root },
});
const css = await build({ ...common, entryPoints: ['preview/fonts.css'], loader: { '.woff2': 'dataurl', '.woff': 'empty' } });
const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>أجواء دعايتي | نسخة العرض المحلية</title><meta name="theme-color" content="#6e1626">
<style>${css.outputFiles[0].text}</style></head>
<body><div id="root"></div><script>${code}</script></body></html>`;
fs.mkdirSync(path.join(root, 'preview/dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'preview/dist/index.html'), html);
console.log('index.html', (html.length / 1024 / 1024).toFixed(2), 'MB');
