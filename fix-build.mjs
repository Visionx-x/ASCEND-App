// Fix the build when owner-plugin.js is missing.
// Run from the project folder:  node fix-build.mjs
import fs from 'node:fs';
import path from 'node:path';

const CONFIG = 'vite.config.js';
if (!fs.existsSync(CONFIG)) {
  console.log('vite.config.js not found. Run this from your project folder.');
  process.exit(1);
}

if (fs.existsSync('owner-plugin.js')) {
  console.log('owner-plugin.js is here now, so nothing was changed. Just build again.');
} else {
  const text = fs.readFileSync(CONFIG, 'utf8');
  const next = text
    .replace(/^import ownerPlugin from ['"]\.\/owner-plugin\.js['"];?\r?\n/m, '')
    .replace(/,\s*ownerPlugin\(\)/, '');
  if (next === text) console.log('Config is already fixed.');
  else if (next.includes('ownerPlugin')) console.log('Config looks different. Nothing was changed. Send it to me.');
  else {
    fs.copyFileSync(CONFIG, `${CONFIG}.bak`);
    fs.writeFileSync(CONFIG, next);
    console.log('Fixed vite.config.js (old copy: vite.config.js.bak)');
  }
}

// Is the new design in THIS folder?
const has = (file, mark) => fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(mark);
console.log('\nNew design in this folder:');
console.log(`  Top bar:   ${has('src/components/Header.jsx', 'hd-bubble') ? 'yes' : 'NO'}`);
console.log(`  Character: ${has('src/pages/Character.jsx', 'cx-card') ? 'yes' : 'NO'}`);
console.log(`  Arena:     ${has('src/pages/Arena.jsx', 'Math.max(4, others.length)') ? 'yes' : 'NO'}`);

// Does any page call a local address that the plugin may have served?
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
if (fs.existsSync('src')) {
  const calls = walk('src').filter((f) => /\.jsx?$/.test(f) && /fetch\(\s*['"`]\//.test(fs.readFileSync(f, 'utf8')));
  if (calls.length) console.log(`\nSend me these files, they may need the plugin:\n  ${calls.join('\n  ')}`);
}
