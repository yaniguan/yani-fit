import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const assetsDir = path.join(distDir, 'assets');
const swPath = path.join(distDir, 'sw.js');

if (fs.existsSync(assetsDir) && fs.existsSync(swPath)) {
  const assetFiles = fs
    .readdirSync(assetsDir)
    .map((f) => `'./assets/${f}'`)
    .join(',\n  ');

  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace('__BUILD_ID__', String(Date.now()));
  sw = sw.replace("'./icon-512.png'", `'./icon-512.png',\n  ${assetFiles}`);
  fs.writeFileSync(swPath, sw, 'utf8');
  console.log('Stamped build ID and assets into dist/sw.js');
}
