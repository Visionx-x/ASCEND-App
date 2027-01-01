// Renames the Android package to com.habitascend.app. Run in ASCEND-App:  node rename.mjs
import fs from 'node:fs';
import path from 'node:path';

const ID = 'com.habitascend.app';
const gradle = 'android/app/build.gradle';
const config = ['capacitor.config.ts', 'capacitor.config.json', 'capacitor.config.js'].find((f) => fs.existsSync(f));
if (!config || !fs.existsSync(gradle)) { console.error('Run this inside your ASCEND-App folder.'); process.exit(1); }

const old = /applicationId\s*=?\s*["']([\w.]+)["']/.exec(fs.readFileSync(gradle, 'utf8'))?.[1];
if (!old) { console.error('applicationId not found in build.gradle. Send me that file.'); process.exit(1); }
if (old === ID) { console.log('Already renamed.'); process.exit(0); }

const backup = `backup-${Date.now()}`;
const keep = (file) => {
  fs.mkdirSync(path.join(backup, path.dirname(file)), { recursive: true });
  fs.copyFileSync(file, path.join(backup, file));
};
const swap = (file) => {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  const next = text.replaceAll(old, ID);
  if (next === text) return;
  keep(file);
  fs.writeFileSync(file, next);
  console.log('updated ' + file);
};

[config, gradle, 'android/app/src/main/res/values/strings.xml', 'android/app/src/main/AndroidManifest.xml'].forEach(swap);

// MainActivity must sit in a folder that matches the package name
const root = 'android/app/src/main/java';
const from = path.join(root, ...old.split('.'));
const to = path.join(root, ...ID.split('.'));
if (fs.existsSync(from)) {
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const source = path.join(from, name);
    if (!fs.statSync(source).isFile()) continue;
    keep(source);
    fs.writeFileSync(path.join(to, name), fs.readFileSync(source, 'utf8').replaceAll(old, ID));
    fs.rmSync(source);
    console.log('moved ' + name);
  }
} else console.log('WARNING: MainActivity folder not found. Send me a screenshot of android/app/src/main/java.');

console.log(`\n${old} -> ${ID}\nOld files are in ${backup}`);
