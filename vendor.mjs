// Refresh the self-contained static assets after updating npm dependencies.
import { copyFileSync, mkdirSync } from 'node:fs';
mkdirSync('assets', {recursive:true});
const copy = (from,to) => copyFileSync('node_modules/'+from, 'assets/'+to);
for (const [pkg, font, weight, target] of [
  ['@fontsource-variable','dm-sans','wght','sans.woff2'],
  ['@fontsource','lilita-one','400','round.woff'],
  ['@fontsource','space-grotesk','700','modern.woff'],
  ['@fontsource','fraunces','800','classic.woff']
]) {
  copy(pkg+'/'+font+'/files/'+font+'-latin-'+weight+'-normal.'+target.split('.')[1],target);
  copy(pkg+'/'+font+'/LICENSE',font+'-license.txt');
}
copy('opentype.js/dist/opentype.min.js','opentype.min.js');
copy('opentype.js/LICENSE','opentype-license.txt');
copy('manifold-3d/LICENSE','manifold-license.txt');
for (const file of ['manifold.js','manifold.wasm']) copy('manifold-3d/'+file,file);
