// ASCEND step 2: safer saving and tamper-checked backups.  Run:  node step2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const need = ['package.json', 'src/lib/storage.js', 'src/main.jsx', 'src/pages/Profile.jsx'];
const missing = need.filter((f) => !fs.existsSync(f));
if (missing.length) { console.error('Run this in ASCEND-App. Missing: ' + missing.join(', ')); process.exit(1); }

// work out every change first, so nothing is half updated
function edit(file, pairs) {
  let text = read(file);
  for (const [find, put] of pairs) {
    if (text.includes(put)) continue;
    if (!text.includes(find)) { console.error(`${file} looks different, so nothing was changed. Send it to me.`); process.exit(1); }
    text = text.replace(find, () => put);
  }
  return text;
}
const files = {
  'src/lib/storage.js': Buffer.from('aW1wb3J0IHsgUHJlZmVyZW5jZXMgfSBmcm9tICdAY2FwYWNpdG9yL3ByZWZlcmVuY2VzJzsKaW1wb3J0IHsgaW5pdGlhbFN0YXRlLCByb2xsb3ZlciwgdW5sb2NrQWNoaWV2ZW1lbnRzIH0gZnJvbSAnLi9nYW1lLmpzJzsKaW1wb3J0IHsgREVGQVVMVF9NSVNTSU9OUyB9IGZyb20gJy4vY29uc3RhbnRzLmpzJzsKCmNvbnN0IEtFWSA9ICdhc2NlbmRfcnBnX3N0YXRlX3YyJzsKbGV0IGNhY2hlID0gbnVsbDsgLy8gdGhlIHNhdmUgcmVhZCBmcm9tIHRoZSBwaG9uZSBiZWZvcmUgdGhlIGFwcCBzdGFydHMKbGV0IHF1ZXVlID0gUHJvbWlzZS5yZXNvbHZlKCk7IC8vIGtlZXBzIHdyaXRlcyBpbiBvcmRlcgoKLy8gQWxzbyB1cGdyYWRlcyBzYXZlcyBtYWRlIGJ5IHRoZSBlYXJsaWVyIHZlcnNpb24sIGFuZCBjaGVja3MgYmFja3VwcwpleHBvcnQgZnVuY3Rpb24gbWlncmF0ZShzYXZlZCkgewogIGlmICghc2F2ZWQgfHwgIUFycmF5LmlzQXJyYXkoc2F2ZWQubWlzc2lvbnMpIHx8ICFzYXZlZC5hdHRyaWJ1dGVzKSB0aHJvdyBuZXcgRXJyb3IoJ05vdCBhbiBBU0NFTkQgc2F2ZScpOwogIGNvbnN0IGJhc2UgPSBpbml0aWFsU3RhdGUoKTsKICBjb25zdCBtaXNzaW9ucyA9IHNhdmVkLm1pc3Npb25zLm1hcCgobSkgPT4gewogICAgY29uc3QgZGVmID0gREVGQVVMVF9NSVNTSU9OUy5maW5kKChkKSA9PiBkLmlkID09PSBtLmlkKTsKICAgIHJldHVybiB7IHNsb3Q6ICdXb3JrJywgbWludXRlczogMCwgZGF5czogYmFzZS5taXNzaW9uc1swXS5kYXlzLCAuLi5kZWYsIC4uLm0gfTsKICB9KTsKICBjb25zdCBjb21wbGV0aW9ucyA9IHNhdmVkLmNvbXBsZXRpb25zID8/IE9iamVjdC52YWx1ZXMoc2F2ZWQuYXR0cmlidXRlcykucmVkdWNlKChuLCBhKSA9PiBuICsgYS5jb3VudCwgMCk7CiAgcmV0dXJuIHVubG9ja0FjaGlldmVtZW50cyhyb2xsb3Zlcih7IC4uLmJhc2UsIGVhcmx5QmlyZDogZmFsc2UsIC4uLnNhdmVkLCBtaXNzaW9ucywgY29tcGxldGlvbnMgfSkpOwp9CgovLyBDYWxsIG9uY2UgYmVmb3JlIHRoZSBmaXJzdCByZW5kZXIuIE9sZGVyIHNhdmVzIGluIGxvY2FsU3RvcmFnZSBhcmUgcGlja2VkIHVwIHRvby4KZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGluaXRTdG9yYWdlKCkgewogIHRyeSB7CiAgICBjYWNoZSA9IChhd2FpdCBQcmVmZXJlbmNlcy5nZXQoeyBrZXk6IEtFWSB9KSkudmFsdWU7CiAgfSBjYXRjaCB7CiAgICBjYWNoZSA9IG51bGw7CiAgfQp9CgpleHBvcnQgZnVuY3Rpb24gbG9hZFN0YXRlKCkgewogIGxldCByYXcgPSBjYWNoZTsKICB0cnkgewogICAgcmF3ID0gcmF3IHx8IGxvY2FsU3RvcmFnZS5nZXRJdGVtKEtFWSk7CiAgICBpZiAocmF3KSByZXR1cm4gbWlncmF0ZShKU09OLnBhcnNlKHJhdykpOwogIH0gY2F0Y2ggewogICAgLy8ga2VlcCBhIGNvcHkgb2YgYW4gdW5yZWFkYWJsZSBzYXZlLCBzbyBpdCBjYW4gc3RpbGwgYmUgcmVjb3ZlcmVkCiAgICBpZiAocmF3KSBQcmVmZXJlbmNlcy5zZXQoeyBrZXk6IGAke0tFWX1fYnJva2VuYCwgdmFsdWU6IHJhdyB9KS5jYXRjaCgoKSA9PiB7fSk7CiAgfQogIHJldHVybiB1bmxvY2tBY2hpZXZlbWVudHMoaW5pdGlhbFN0YXRlKCkpOwp9CgpleHBvcnQgZnVuY3Rpb24gc2F2ZVN0YXRlKHN0YXRlKSB7CiAgY29uc3QgdmFsdWUgPSBKU09OLnN0cmluZ2lmeShzdGF0ZSk7CiAgY2FjaGUgPSB2YWx1ZTsKICB0cnkgewogICAgbG9jYWxTdG9yYWdlLnNldEl0ZW0oS0VZLCB2YWx1ZSk7CiAgfSBjYXRjaCB7CiAgICAvLyBzdG9yYWdlIGZ1bGwgb3IgYmxvY2tlZDogUHJlZmVyZW5jZXMgc3RpbGwgZ2V0cyBpdAogIH0KICBxdWV1ZSA9IHF1ZXVlLnRoZW4oKCkgPT4gUHJlZmVyZW5jZXMuc2V0KHsga2V5OiBLRVksIHZhbHVlIH0pKS5jYXRjaCgoKSA9PiB7fSk7Cn0KCi8qIEJhY2t1cHMgY2FycnkgYSBjaGVjayBjb2RlLCBzbyBoYW5kLWVkaXRlZCBvbmVzIGFyZSByZWZ1c2VkLgogICBUaGlzIHN0b3BzIGNhc3VhbCBjaGVhdGluZyBvbmx5OiByZWFsIHByb3RlY3Rpb24gbmVlZHMgYSBzZXJ2ZXIuICovCmZ1bmN0aW9uIGNoZWNrQ29kZSh0ZXh0KSB7CiAgbGV0IGEgPSAweGRlYWRiZWVmOwogIGxldCBiID0gMHg0MWM2Y2U1NzsKICBmb3IgKGNvbnN0IGNoIG9mIGBhc2NlbmQ6JHt0ZXh0fWApIHsKICAgIGNvbnN0IGMgPSBjaC5jb2RlUG9pbnRBdCgwKTsKICAgIGEgPSBNYXRoLmltdWwoYSBeIGMsIDI2NTQ0MzU3NjEpOwogICAgYiA9IE1hdGguaW11bChiIF4gYywgMTU5NzMzNDY3Nyk7CiAgfQogIHJldHVybiBgJHsoYSA+Pj4gMCkudG9TdHJpbmcoMzYpfS4keyhiID4+PiAwKS50b1N0cmluZygzNil9YDsKfQoKZXhwb3J0IGNvbnN0IG1ha2VCYWNrdXAgPSAoc3RhdGUpID0+IHsKICBjb25zdCBkYXRhID0gSlNPTi5zdHJpbmdpZnkoc3RhdGUpOwogIHJldHVybiBKU09OLnN0cmluZ2lmeSh7IGFwcDogJ2FzY2VuZCcsIGRhdGEsIGNvZGU6IGNoZWNrQ29kZShkYXRhKSB9KTsKfTsKCmV4cG9ydCBmdW5jdGlvbiByZWFkQmFja3VwKHRleHQpIHsKICBjb25zdCBib3ggPSBKU09OLnBhcnNlKHRleHQudHJpbSgpKTsKICBpZiAoYm94LmFwcCA9PT0gJ2FzY2VuZCcgJiYgYm94LmNvZGUgPT09IGNoZWNrQ29kZShib3guZGF0YSkpIHJldHVybiBtaWdyYXRlKEpTT04ucGFyc2UoYm94LmRhdGEpKTsKICAvLyBvbGQgYmFja3VwcyB3aXRob3V0IGEgY29kZSBhcmUgYWNjZXB0ZWQgb25seSB3aGlsZSBkZXZlbG9waW5nCiAgaWYgKGltcG9ydC5tZXRhLmVudj8uREVWICYmICFib3guYXBwKSByZXR1cm4gbWlncmF0ZShib3gpOwogIHRocm93IG5ldyBFcnJvcignQmFja3VwIHdhcyBjaGFuZ2VkJyk7Cn0K', 'base64').toString('utf8'),
  'src/main.jsx': edit('src/main.jsx', [
    ["import App from './App.jsx';", "import App from './App.jsx';\nimport { initStorage } from './lib/storage.js';"],
    ["ReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>,\n);",
      "initStorage().finally(() => ReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>,\n));"],
  ]),
  'src/pages/Profile.jsx': edit('src/pages/Profile.jsx', [
    ["import { migrate } from '../lib/storage.js';", "import { makeBackup, readBackup } from '../lib/storage.js';"],
    ['const text = JSON.stringify(state);', 'const text = makeBackup(state);'],
    ['const restored = migrate(JSON.parse(backup));', 'const restored = readBackup(backup);'],
  ]),
};

const pkg = JSON.parse(read('package.json'));
if (!pkg.dependencies?.['@capacitor/preferences']) execSync('npm install @capacitor/preferences@8', { stdio: 'inherit' });

const backup = `backup-${Date.now()}`;
for (const [file, text] of Object.entries(files)) {
  const copy = path.join(backup, file);
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(file, copy);
  fs.writeFileSync(file, text);
  console.log('updated ' + file);
}
console.log(`Old files are in ${backup}\nNow run: npm run build, npx cap sync android, npx cap run android`);
