import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const distDir = './dist';
const assetsDir = './dist/assets';
const cityDir = path.resolve('./showcase-city');
const cityDistDir = path.join(cityDir, 'dist');
const targetCityDir = path.join(distDir, 'city');

// Build showcase-city and copy its output into dist/city/
if (fs.existsSync(cityDir)) {
  if (!fs.existsSync(path.join(cityDir, 'node_modules'))) {
    console.log('Installing showcase-city dependencies...');
    execSync('npm ci', { cwd: cityDir, stdio: 'inherit' });
  }
  console.log('Building showcase-city...');
  execSync('npm run build', { cwd: cityDir, stdio: 'inherit' });

  if (fs.existsSync(cityDistDir)) {
    fs.rmSync(targetCityDir, { recursive: true, force: true });
    fs.cpSync(cityDistDir, targetCityDir, { recursive: true });
    // Cloudflare Workers static assets have a 25 MiB per-file limit
    const MAX_ASSET_BYTES = 25 * 1024 * 1024;
    for (const file of getFiles(targetCityDir)) {
      if (fs.statSync(file).size > MAX_ASSET_BYTES) {
        fs.rmSync(file, { force: true });
        console.log(`Removed oversized asset (>25 MiB) from dist/city: ${path.relative(targetCityDir, file)}`);
      }
    }
    console.log(`Successfully copied showcase-city build to ${targetCityDir}`);
  } else {
    throw new Error(`showcase-city build output not found at ${cityDistDir}`);
  }
}

function getFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  const list = fs.readdirSync(dir);
  for (const item of list) {
    const fullPath = path.join(dir, item);
    if (fs.statSync(fullPath).isDirectory()) {
      getFiles(fullPath, files);
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

const allFiles = getFiles(assetsDir);
const assetPaths = allFiles.map(file => {
  const relative = path.relative(distDir, file).replace(/\\/g, '/');
  return `/${relative}`;
});

// Add other critical static assets from public folder (exclude large video files)
assetPaths.push('/favicon.svg');
assetPaths.push('/icons.svg');
assetPaths.push('/resume.html');

console.log('Detected build assets for PWA caching:', assetPaths);

const swPath = './dist/sw.js';
if (fs.existsSync(swPath)) {
  let swContent = fs.readFileSync(swPath, 'utf8');
  
  const formattedAssets = assetPaths.map(p => `"${p}"`).join(',\n        ');
  
  swContent = swContent.replace('/* ASSETS_TO_CACHE */', formattedAssets);
  fs.writeFileSync(swPath, swContent, 'utf8');
  console.log('Successfully injected asset list into dist/sw.js');
} else {
  console.error('sw.js not found in dist/ folder!');
}
