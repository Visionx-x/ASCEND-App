// Move the Refer & Earn card below the More page menu.
// Run from the project folder:  node move-refer.mjs
import fs from 'node:fs';

const APP = 'src/App.jsx';
const PAGE = 'src/pages/Refer.jsx';
if (!fs.existsSync(APP) || !fs.existsSync(PAGE)) {
  console.log('Run this from your project folder, after referral-update.mjs. Nothing was changed.');
  process.exit(1);
}

const app = fs.readFileSync(APP, 'utf8');
const found = /(\{tab === 'more' && <ReferBanner [^\n]*?\/>\})(\{pages\[tab\]\})/;

if (found.test(app)) {
  fs.writeFileSync(APP, app.replace(found, '$2$1'));
  fs.writeFileSync(PAGE, fs.readFileSync(PAGE, 'utf8').replace('rounded-3xl p-4 mb-4 flex', 'rounded-3xl p-4 mt-4 flex'));
  console.log('Done. Refer & Earn is now below the menu.');
} else if (app.includes('{pages[tab]}{tab === \'more\' && <ReferBanner')) {
  console.log('Already moved.');
} else {
  console.log('App.jsx looks different. Nothing was changed. Send it to me.');
}
