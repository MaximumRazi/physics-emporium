// Cloudflare asset preparation. Run from the repository root with node prepare-preview.mjs.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, copyFileSync, statSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
const output = 'preview-dist';
mkdirSync(output); // Refuse to mix in any previous build.
let files = 0;
function include(path) {
  if (statSync(path).size > 25 * 1024 * 1024) throw Error('Oversized file: ' + path);
  const target = join(output, path);
  mkdirSync(dirname(target), {recursive:true});
  if (path === 'contact.html') {
    const source = readFileSync(path,'utf8');
    const preview = source.replace(/<form\b[^>]*data-netlify="true"[^>]*>[\s\S]*?<\/form>/i,
      '<p style="padding:20px"><a href="https://physicsemporium.netlify.app/contact.html">Continue to the contact form</a>. Messages are handled through our existing contact service while we migrate.</p>');
    if (preview === source || /<form\b/i.test(preview)) throw Error('Review contact form before publishing');
    writeFileSync(target, preview);
  } else copyFileSync(path,target);
  files++;
}
function walk(dir) {
  for (const entry of readdirSync(dir,{withFileTypes:true})) {
    if (entry.name.startsWith('.') || entry.name === '_checks') continue;
    const path = join(dir,entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.isFile() && /\.(html|css|js|webmanifest|ico|svg|png|jpe?g|webp|gif|woff2?|mp4|pdf|csv|txt|md)$/i.test(path)) include(path);
    else if (entry.isFile() && /^sanctum\/learning\/revisio-perpetua\/.*\.json$/.test(path.replaceAll('\\','/'))) include(path); // its question bank and cards
  }
}
for (const dir of ['assets','sanctum','simulations']) walk(dir);
for (const file of ['index.html','about.html','archive.html','contact.html','laboratory.html','thanks.html','under-construction.html','_redirects']) include(file);
for (const file of ['index.html','sw.js','manifest.webmanifest']) {
  for (const app of ['esat-superstars','physics-superstars']) if (!existsSync(join(output,'sanctum/learning',app,file))) throw Error('Missing ' + app + '/' + file);
}
for (const file of ['index.html','app.js','app.css','emporium-ui.css','sw.js','manifest.webmanifest','version.json','data/bank.json','data/cards.json']) {
  if (!existsSync(join(output,'sanctum/learning/revisio-perpetua',file))) throw Error('Missing revisio-perpetua/' + file);
}
// Cloudflare minds capital letters in file names (Netlify did not), so stop the build if a page
// asks for a script or stylesheet that is not there under exactly that name.
function checkRefs(dir) {
  for (const entry of readdirSync(dir,{withFileTypes:true})) {
    const path = join(dir,entry.name);
    if (entry.isDirectory()) checkRefs(path);
    else if (entry.name.endsWith('.html')) for (const m of readFileSync(path,'utf8').matchAll(/<(?:script\b[^>]*?\ssrc|link\b[^>]*?rel="stylesheet"[^>]*?\shref)="([^":]+)"/g)) {
      const ref = m[1].split(/[?#]/)[0]; if (!ref || ref.startsWith('//')) continue;
      const target = ref[0] === '/' ? join(output,ref) : join(dirname(path),ref);
      if (!existsSync(target)) throw Error('Missing file: ' + path + ' asks for ' + ref);
    }
  }
}
checkRefs(output);
writeFileSync(join(output,'_headers'),'https://physics-emporium-preview.physics-emporium-arena.workers.dev/*\n  X-Robots-Tag: noindex, nofollow\n' +
  "/sanctum/learning/revisio-perpetua/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n");
console.log('Cloudflare build:',files,'site files plus _headers');
