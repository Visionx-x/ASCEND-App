// ASCEND step 3: Google sign-in and cloud save.  Run:  node step3.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const stop = (text) => { console.error(text + ' Nothing was changed.'); process.exit(1); };
const need = ['package.json', 'capacitor.config.json', 'android/variables.gradle', 'android/app/build.gradle', 'android/app/google-services.json', 'src/App.jsx', 'src/pages/Profile.jsx'];
const missing = need.filter((f) => !fs.existsSync(f));
if (missing.length) stop('Run this in ASCEND-App. Missing: ' + missing.join(', ') + '.');
if (!/applicationId\s*=?\s*["']com\.habitascend\.app["']/.test(read('android/app/build.gradle'))) stop('The Android package is not renamed yet. Run "node rename.mjs" first.');

// work out every change first, so nothing is half updated
function edit(file, marker, pairs) {
  let text = read(file);
  if (text.includes(marker)) return text;
  for (const [find, put] of pairs) {
    if (!text.includes(find)) stop(file + ' looks different. Send it to me.');
    text = text.replace(find, () => put);
  }
  return text;
}
const decode = (s) => Buffer.from(s, 'base64').toString('utf8');
const config = JSON.parse(read('capacitor.config.json'));
config.appId = 'com.habitascend.app';
config.plugins = { ...config.plugins, FirebaseAuthentication: { skipNativeAuth: true, providers: ['google.com'] } };

const files = {
  'src/lib/firebase.js': decode('Ly8gVGhlIHdlYiBjb25maWcgaXMgc2FmZSB0byBzaGlwOiB0aGUgRmlyZXN0b3JlIHJ1bGVzIGFyZSB3aGF0IHByb3RlY3QgdGhlIGRhdGEuCmltcG9ydCB7IGluaXRpYWxpemVBcHAgfSBmcm9tICdmaXJlYmFzZS9hcHAnOwppbXBvcnQgeyBnZXRBdXRoLCBpbmRleGVkREJMb2NhbFBlcnNpc3RlbmNlLCBpbml0aWFsaXplQXV0aCB9IGZyb20gJ2ZpcmViYXNlL2F1dGgnOwppbXBvcnQgeyBnZXRGaXJlc3RvcmUgfSBmcm9tICdmaXJlYmFzZS9maXJlc3RvcmUnOwppbXBvcnQgeyBDYXBhY2l0b3IgfSBmcm9tICdAY2FwYWNpdG9yL2NvcmUnOwoKY29uc3QgYXBwID0gaW5pdGlhbGl6ZUFwcCh7CiAgYXBpS2V5OiAnQUl6YVN5Q21mUnF5WHI3MzB5RWlId1NPamdwaWE1bGh3Yi1hMGJzJywKICBhdXRoRG9tYWluOiAnYXNjZW5kLWFwcC1hM2RlYi5maXJlYmFzZWFwcC5jb20nLAogIHByb2plY3RJZDogJ2FzY2VuZC1hcHAtYTNkZWInLAogIHN0b3JhZ2VCdWNrZXQ6ICdhc2NlbmQtYXBwLWEzZGViLmZpcmViYXNlc3RvcmFnZS5hcHAnLAogIG1lc3NhZ2luZ1NlbmRlcklkOiAnMTcyMTQzMDgzOTU4JywKICBhcHBJZDogJzE6MTcyMTQzMDgzOTU4OndlYjo1ODg4ZjIyYzExODVhMjNlZTY0MTE3JywKfSk7CgpleHBvcnQgY29uc3QgYXV0aCA9IENhcGFjaXRvci5pc05hdGl2ZVBsYXRmb3JtKCkgPyBpbml0aWFsaXplQXV0aChhcHAsIHsgcGVyc2lzdGVuY2U6IGluZGV4ZWREQkxvY2FsUGVyc2lzdGVuY2UgfSkgOiBnZXRBdXRoKGFwcCk7CmV4cG9ydCBjb25zdCBkYiA9IGdldEZpcmVzdG9yZShhcHApOwo='),
  'src/lib/cloud.js': decode('aW1wb3J0IHsgdXNlRWZmZWN0LCB1c2VSZWYgfSBmcm9tICdyZWFjdCc7CmltcG9ydCB7IENhcGFjaXRvciB9IGZyb20gJ0BjYXBhY2l0b3IvY29yZSc7CmltcG9ydCB7IEZpcmViYXNlQXV0aGVudGljYXRpb24gfSBmcm9tICdAY2FwYWNpdG9yLWZpcmViYXNlL2F1dGhlbnRpY2F0aW9uJzsKaW1wb3J0IHsgR29vZ2xlQXV0aFByb3ZpZGVyLCBzaWduSW5XaXRoQ3JlZGVudGlhbCwgc2lnbkluV2l0aFBvcHVwLCBzaWduT3V0IH0gZnJvbSAnZmlyZWJhc2UvYXV0aCc7CmltcG9ydCB7IGRvYywgZ2V0RG9jRnJvbVNlcnZlciwgc2VydmVyVGltZXN0YW1wLCBzZXREb2MgfSBmcm9tICdmaXJlYmFzZS9maXJlc3RvcmUnOwppbXBvcnQgeyBhdXRoLCBkYiB9IGZyb20gJy4vZmlyZWJhc2UuanMnOwppbXBvcnQgeyBtaWdyYXRlIH0gZnJvbSAnLi9zdG9yYWdlLmpzJzsKCi8vIFNldCBvbmNlIHRoaXMgcGhvbmUgYW5kIHRoZSBhY2NvdW50IGFncmVlLiBVbnRpbCB0aGVuIG5vdGhpbmcgaXMgdXBsb2FkZWQgb3ZlciB0aGUgY2xvdWQgc2F2ZS4KY29uc3QgTElOSyA9ICdhc2NlbmQtY2xvdWQnOwpleHBvcnQgY29uc3QgaXNMaW5rZWQgPSAodWlkKSA9PiBsb2NhbFN0b3JhZ2UuZ2V0SXRlbShMSU5LKSA9PT0gdWlkOwpleHBvcnQgY29uc3QgbGluayA9ICh1aWQpID0+IGxvY2FsU3RvcmFnZS5zZXRJdGVtKExJTkssIHVpZCk7Cgpjb25zdCBzYXZlRG9jID0gKHVpZCkgPT4gZG9jKGRiLCAndXNlcnMnLCB1aWQpOwpleHBvcnQgY29uc3QgdXBsb2FkID0gKHVpZCwgc3RhdGUpID0+IHNldERvYyhzYXZlRG9jKHVpZCksIHsgZGF0YTogSlNPTi5zdHJpbmdpZnkoc3RhdGUpLCB1cGRhdGVkQXQ6IHNlcnZlclRpbWVzdGFtcCgpIH0pOwpleHBvcnQgYXN5bmMgZnVuY3Rpb24gZG93bmxvYWQodWlkKSB7CiAgY29uc3Qgc25hcCA9IGF3YWl0IGdldERvY0Zyb21TZXJ2ZXIoc2F2ZURvYyh1aWQpKTsKICByZXR1cm4gc25hcC5leGlzdHMoKSA/IG1pZ3JhdGUoSlNPTi5wYXJzZShzbmFwLmRhdGEoKS5kYXRhKSkgOiBudWxsOwp9CgpleHBvcnQgYXN5bmMgZnVuY3Rpb24gc2lnbkluR29vZ2xlKCkgewogIGlmICghQ2FwYWNpdG9yLmlzTmF0aXZlUGxhdGZvcm0oKSkgcmV0dXJuIHNpZ25JbldpdGhQb3B1cChhdXRoLCBuZXcgR29vZ2xlQXV0aFByb3ZpZGVyKCkpOwogIGNvbnN0IHJlc3VsdCA9IGF3YWl0IEZpcmViYXNlQXV0aGVudGljYXRpb24uc2lnbkluV2l0aEdvb2dsZSgpOwogIHJldHVybiBzaWduSW5XaXRoQ3JlZGVudGlhbChhdXRoLCBHb29nbGVBdXRoUHJvdmlkZXIuY3JlZGVudGlhbChyZXN1bHQuY3JlZGVudGlhbD8uaWRUb2tlbikpOwp9CgpleHBvcnQgYXN5bmMgZnVuY3Rpb24gc2lnbk91dEFsbCgpIHsKICBsb2NhbFN0b3JhZ2UucmVtb3ZlSXRlbShMSU5LKTsKICBpZiAoQ2FwYWNpdG9yLmlzTmF0aXZlUGxhdGZvcm0oKSkgYXdhaXQgRmlyZWJhc2VBdXRoZW50aWNhdGlvbi5zaWduT3V0KCk7CiAgYXdhaXQgc2lnbk91dChhdXRoKTsKfQoKLyogVXBsb2FkcyAzMCBzZWNvbmRzIGFmdGVyIHRoZSBsYXN0IGNoYW5nZSwgb3IgYXQgb25jZSB3aGVuIHRoZSBhcHAgaXMgcHV0IGF3YXkgKi8KZXhwb3J0IGZ1bmN0aW9uIHVzZUNsb3VkVXBsb2FkKHN0YXRlKSB7CiAgY29uc3QgbGF0ZXN0ID0gdXNlUmVmKHN0YXRlKTsKICBjb25zdCBkaXJ0eSA9IHVzZVJlZihmYWxzZSk7CiAgbGF0ZXN0LmN1cnJlbnQgPSBzdGF0ZTsKCiAgY29uc3Qgc2VuZCA9ICgpID0+IHsKICAgIGNvbnN0IHVzZXIgPSBhdXRoLmN1cnJlbnRVc2VyOwogICAgaWYgKCFkaXJ0eS5jdXJyZW50IHx8ICF1c2VyIHx8ICFpc0xpbmtlZCh1c2VyLnVpZCkpIHJldHVybjsKICAgIGRpcnR5LmN1cnJlbnQgPSBmYWxzZTsKICAgIHVwbG9hZCh1c2VyLnVpZCwgbGF0ZXN0LmN1cnJlbnQpLmNhdGNoKCgpID0+IHsgZGlydHkuY3VycmVudCA9IHRydWU7IH0pOwogIH07CgogIHVzZUVmZmVjdCgoKSA9PiB7CiAgICBkaXJ0eS5jdXJyZW50ID0gdHJ1ZTsKICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dChzZW5kLCAzMDAwMCk7CiAgICByZXR1cm4gKCkgPT4gY2xlYXJUaW1lb3V0KHRpbWVyKTsKICB9LCBbc3RhdGVdKTsKCiAgdXNlRWZmZWN0KCgpID0+IHsKICAgIGNvbnN0IGhpZGUgPSAoKSA9PiB7IGlmIChkb2N1bWVudC52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSBzZW5kKCk7IH07CiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd2aXNpYmlsaXR5Y2hhbmdlJywgaGlkZSk7CiAgICByZXR1cm4gKCkgPT4gZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndmlzaWJpbGl0eWNoYW5nZScsIGhpZGUpOwogIH0sIFtdKTsKfQo='),
  'src/components/CloudCard.jsx': decode('aW1wb3J0IHsgdXNlRWZmZWN0LCB1c2VTdGF0ZSB9IGZyb20gJ3JlYWN0JzsKaW1wb3J0IHsgb25BdXRoU3RhdGVDaGFuZ2VkIH0gZnJvbSAnZmlyZWJhc2UvYXV0aCc7CmltcG9ydCB7IGF1dGggfSBmcm9tICcuLi9saWIvZmlyZWJhc2UuanMnOwppbXBvcnQgeyBkb3dubG9hZCwgaXNMaW5rZWQsIGxpbmssIHNpZ25Jbkdvb2dsZSwgc2lnbk91dEFsbCwgdXBsb2FkIH0gZnJvbSAnLi4vbGliL2Nsb3VkLmpzJzsKCmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIENsb3VkQ2FyZCh7IHN0YXRlLCBvblJlc3RvcmUsIG5vdGlmeSB9KSB7CiAgY29uc3QgW3VzZXIsIHNldFVzZXJdID0gdXNlU3RhdGUoYXV0aC5jdXJyZW50VXNlcik7CiAgY29uc3QgW2Nob2ljZSwgc2V0Q2hvaWNlXSA9IHVzZVN0YXRlKG51bGwpOyAvLyBjbG91ZCBzYXZlIHdhaXRpbmcgZm9yIGEgZGVjaXNpb24KICBjb25zdCBbYnVzeSwgc2V0QnVzeV0gPSB1c2VTdGF0ZShmYWxzZSk7CgogIHVzZUVmZmVjdCgoKSA9PiBvbkF1dGhTdGF0ZUNoYW5nZWQoYXV0aCwgc2V0VXNlciksIFtdKTsKCiAgY29uc3QgcnVuID0gYXN5bmMgKGpvYikgPT4gewogICAgc2V0QnVzeSh0cnVlKTsKICAgIHRyeSB7CiAgICAgIGF3YWl0IGpvYigpOwogICAgfSBjYXRjaCAoZSkgewogICAgICBjb25zb2xlLndhcm4oZSk7CiAgICAgIG5vdGlmeSgnQ0xPVUQgRkFJTEVELCBUUlkgQUdBSU4nKTsKICAgIH0KICAgIHNldEJ1c3koZmFsc2UpOwogIH07CgogIGNvbnN0IGNvbm5lY3QgPSBhc3luYyAodWlkKSA9PiB7CiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGRvd25sb2FkKHVpZCk7CiAgICBpZiAoc2F2ZWQpIHJldHVybiBzZXRDaG9pY2Uoc2F2ZWQpOwogICAgYXdhaXQgdXBsb2FkKHVpZCwgc3RhdGUpOwogICAgbGluayh1aWQpOwogICAgbm90aWZ5KCdQUk9HUkVTUyBTQVZFRCBUTyBDTE9VRCcpOwogIH07CgogIGNvbnN0IHNpZ25JbiA9ICgpID0+IHJ1bihhc3luYyAoKSA9PiB7CiAgICBjb25zdCB7IHVzZXI6IHNpZ25lZEluIH0gPSBhd2FpdCBzaWduSW5Hb29nbGUoKTsKICAgIGF3YWl0IGNvbm5lY3Qoc2lnbmVkSW4udWlkKTsKICB9KTsKICBjb25zdCB1c2VDbG91ZCA9ICgpID0+IHsKICAgIGxpbmsodXNlci51aWQpOwogICAgb25SZXN0b3JlKGNob2ljZSk7CiAgICBzZXRDaG9pY2UobnVsbCk7CiAgfTsKICBjb25zdCBrZWVwUGhvbmUgPSAoKSA9PiBydW4oYXN5bmMgKCkgPT4gewogICAgaWYgKCF3aW5kb3cuY29uZmlybSgnUmVwbGFjZSB0aGUgY2xvdWQgc2F2ZSB3aXRoIHRoZSBwcm9ncmVzcyBvbiB0aGlzIHBob25lPycpKSByZXR1cm47CiAgICBhd2FpdCB1cGxvYWQodXNlci51aWQsIHN0YXRlKTsKICAgIGxpbmsodXNlci51aWQpOwogICAgc2V0Q2hvaWNlKG51bGwpOwogICAgbm90aWZ5KCdQUk9HUkVTUyBTQVZFRCBUTyBDTE9VRCcpOwogIH0pOwoKICBjb25zdCBidXR0b24gPSAndWktZ28gdy1mdWxsIHB5LTIuNSByb3VuZGVkLXhsIGZvbnQtZGlzcGxheSB0ZXh0LXNtIGZvbnQtYm9sZCBkaXNhYmxlZDpvcGFjaXR5LTQwJzsKICBjb25zdCBsaW5rZWQgPSB1c2VyICYmIGlzTGlua2VkKHVzZXIudWlkKTsKCiAgcmV0dXJuICgKICAgIDxzZWN0aW9uIGNsYXNzTmFtZT0idWktcGFuZWwgcm91bmRlZC0zeGwgcC00IHNwYWNlLXktMyI+CiAgICAgIDxoMyBjbGFzc05hbWU9ImZvbnQtZGlzcGxheSB0ZXh0LWJhc2UgZm9udC1ib2xkIHRleHQtd2hpdGUiPkNsb3VkIHNhdmU8L2gzPgogICAgICA8cCBjbGFzc05hbWU9InRleHQteHMgdGV4dC1zbGF0ZS00MDAiPnt1c2VyID8gYFNpZ25lZCBpbiBhcyAke3VzZXIuZW1haWx9YCA6ICdTaWduIGluIHRvIGtlZXAgeW91ciBwcm9ncmVzcyBpZiB5b3UgY2hhbmdlIHBob25lcy4nfTwvcD4KICAgICAgeyF1c2VyICYmIDxidXR0b24gb25DbGljaz17c2lnbklufSBkaXNhYmxlZD17YnVzeX0gY2xhc3NOYW1lPXtidXR0b259PlNpZ24gaW4gd2l0aCBHb29nbGU8L2J1dHRvbj59CiAgICAgIHtjaG9pY2UgJiYgdXNlciAmJiAoCiAgICAgICAgPD4KICAgICAgICAgIDxwIGNsYXNzTmFtZT0idGV4dC14cyB0ZXh0LWdvbGQiPkEgY2xvdWQgc2F2ZSB3YXMgZm91bmQgd2l0aCB7Y2hvaWNlLnRvdGFsWFB9IFhQLiBUaGlzIHBob25lIGhhcyB7c3RhdGUudG90YWxYUH0gWFAuPC9wPgogICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXt1c2VDbG91ZH0gY2xhc3NOYW1lPXtidXR0b259PlVzZSBjbG91ZCBzYXZlPC9idXR0b24+CiAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e2tlZXBQaG9uZX0gZGlzYWJsZWQ9e2J1c3l9IGNsYXNzTmFtZT0idy1mdWxsIHB5LTIgdGV4dC14cyB0ZXh0LXNsYXRlLTMwMCB1bmRlcmxpbmUiPktlZXAgdGhpcyBwaG9uZSdzIHByb2dyZXNzPC9idXR0b24+CiAgICAgICAgPC8+CiAgICAgICl9CiAgICAgIHt1c2VyICYmICFjaG9pY2UgJiYgIWxpbmtlZCAmJiA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHJ1bigoKSA9PiBjb25uZWN0KHVzZXIudWlkKSl9IGRpc2FibGVkPXtidXN5fSBjbGFzc05hbWU9e2J1dHRvbn0+Q29ubmVjdCBjbG91ZCBzYXZlPC9idXR0b24+fQogICAgICB7bGlua2VkICYmICFjaG9pY2UgJiYgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBydW4oYXN5bmMgKCkgPT4geyBhd2FpdCB1cGxvYWQodXNlci51aWQsIHN0YXRlKTsgbm90aWZ5KCdQUk9HUkVTUyBTQVZFRCBUTyBDTE9VRCcpOyB9KX0gZGlzYWJsZWQ9e2J1c3l9IGNsYXNzTmFtZT17YnV0dG9ufT5TYXZlIG5vdzwvYnV0dG9uPn0KICAgICAge3VzZXIgJiYgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBydW4oc2lnbk91dEFsbCl9IGNsYXNzTmFtZT0idy1mdWxsIHB5LTEgdGV4dC14cyB0ZXh0LXNsYXRlLTQwMCB1bmRlcmxpbmUiPlNpZ24gb3V0PC9idXR0b24+fQogICAgPC9zZWN0aW9uPgogICk7Cn0K'),
  'capacitor.config.json': JSON.stringify(config, null, 2) + '\n',
  'android/variables.gradle': edit('android/variables.gradle', 'rgcfaIncludeGoogle', [['ext {', 'ext {\n    rgcfaIncludeGoogle = true']]),
  'src/App.jsx': edit('src/App.jsx', 'useCloudUpload', [
    ["import * as game", "import { useCloudUpload } from './lib/cloud.js';\nimport * as game"],
    ['useEffect(() => saveState(state), [state]);', 'useEffect(() => saveState(state), [state]);\n  useCloudUpload(state);'],
  ]),
  'src/pages/Profile.jsx': edit('src/pages/Profile.jsx', 'CloudCard', [
    ["import { HeroArt", "import CloudCard from '../components/CloudCard.jsx';\nimport { HeroArt"],
    ["{tab === 'Settings' && (<>", "{tab === 'Settings' && (<>\n          <CloudCard state={state} onRestore={onRestore} notify={notify} />"],
  ]),
  'firestore.rules': "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /users/{uid} {\n      allow read, write: if request.auth != null && request.auth.uid == uid;\n    }\n  }\n}\n",
};

const deps = JSON.parse(read('package.json')).dependencies || {};
if (!deps.firebase || !deps['@capacitor-firebase/authentication']) execSync('npm install firebase @capacitor-firebase/authentication@8', { stdio: 'inherit' });

const backup = `backup-${Date.now()}`;
for (const [file, text] of Object.entries(files)) {
  if (fs.existsSync(file)) {
    const copy = path.join(backup, file);
    fs.mkdirSync(path.dirname(copy), { recursive: true });
    fs.copyFileSync(file, copy);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  console.log('updated ' + file);
}
console.log(`Old files are in ${backup}\nNext: paste firestore.rules into the Firebase console, then run\n  npm run build\n  npx cap sync android\n  npx cap run android`);
