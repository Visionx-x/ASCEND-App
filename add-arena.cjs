// Run from the ASCEND-App folder: node add-arena.cjs
const fs = require("fs");
const changed = {};
const read = (file) => changed[file] ?? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
function swap(file, find, replacement) {
  const text = read(file);
  if (!text.includes(find)) throw new Error("Nothing changed. Could not find in " + file + ": " + find);
  changed[file] = text.replace(find, () => replacement);
}
if (!fs.existsSync("src/lib/sync.js")) throw new Error("Run add-cloudsave.cjs first");
const page = "src/pages/Arena.jsx";
if (read(page).includes("arenaOnline")) { console.log("Already applied."); process.exit(0); }

swap(page, "'../lib/arena.js'", "'../lib/arenaOnline.js'");
swap(page, "export default function Arena({ state }) {", "export default function Arena({ state, onPatch }) {");
swap(page, "loadArena().then(setStages).catch(() => setFailed(true));\n  }, []);",
  "loadArena(state).then(setStages).catch((error) => { console.error(error); setFailed(true); });\n  }, [state.hideArena]);");
swap(page, "#{myRank}</div>", "#{myRank > 10 ? '10+' : myRank}</div>");
swap(page, ">{i + 4}</span>", ">{p.id === 'me' && i + 4 > 10 ? '10+' : i + 4}</span>");
swap(page, "      <h3 className=\"text-xs tracking-[0.15em] uppercase text-slate-400\">Leagues</h3>",
  "      <label className=\"flex items-center gap-2 text-xs text-slate-300\"><input type=\"checkbox\" checked={!!state.hideArena} onChange={(e) => onPatch({ hideArena: e.target.checked })} />Hide me from other players</label>\n\n      <h3 className=\"text-xs tracking-[0.15em] uppercase text-slate-400\">Leagues</h3>");

swap("src/App.jsx", "<Arena state={state} />", "<Arena state={state} onPatch={patch} />");

const sync = "src/lib/sync.js";
swap(sync, "import { migrate } from './storage.js';", "import { migrate } from './storage.js';\nimport { publishCard } from './arenaOnline.js';");
swap(sync, "last: json }));\n", "last: json }));\n    await publishCard(latest.current).catch(console.error);\n");

changed["src/lib/arenaOnline.js"] = `import '../cloud.js';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, deleteDoc, getDocs, getCountFromServer, query, where, orderBy, limit } from 'firebase/firestore';
import { TIERS } from './constants.js';
import { levelOf, tierIndexOf, weekStart } from './game.js';

export const IS_SAMPLE = false;
const TOP = 10;
let sent = '';
let cache = null;

// The only details other players can see
function cardOf(state) {
  const week = weekStart(state.today);
  return {
    week,
    tier: tierIndexOf(state),
    name: String(state.name || 'WARRIOR').slice(0, 24),
    level: levelOf(state),
    weekXP: Object.entries(state.history).reduce((n, [day, xp]) => (day >= week ? n + xp : n), 0),
    title: state.activeTitle || null,
    skin: state.skin || null,
    frame: state.frame || null,
  };
}

export async function publishCard(state) {
  const user = getAuth().currentUser;
  if (!user) return;
  const card = state.hideArena ? null : cardOf(state);
  const key = user.uid + JSON.stringify(card);
  if (key === sent) return;
  const ref = doc(getFirestore(), 'arena', user.uid);
  if (card) await setDoc(ref, card);
  else await deleteDoc(ref);
  sent = key;
  cache = null;
}

export async function loadArena(state) {
  await publishCard(state);
  const uid = getAuth().currentUser?.uid;
  const week = weekStart(state.today);
  // Reuse the list for 10 minutes to save database reads
  if (cache && cache.key === uid + week && Date.now() - cache.at < 600000) return cache.stages;
  const cards = collection(getFirestore(), 'arena');
  const stages = await Promise.all(TIERS.map(async (_, tier) => {
    const league = [where('week', '==', week), where('tier', '==', tier)];
    const [top, count] = await Promise.all([
      getDocs(query(cards, ...league, orderBy('weekXP', 'desc'), limit(TOP))),
      getCountFromServer(query(cards, ...league)),
    ]);
    return { top: top.docs.filter((d) => d.id !== uid).map((d) => ({ ...d.data(), id: d.id })), total: count.data().count };
  }));
  cache = { key: uid + week, at: Date.now(), stages };
  return stages;
}
`;

for (const [file, text] of Object.entries(changed)) { fs.writeFileSync(file, text); console.log("Updated " + file); }
