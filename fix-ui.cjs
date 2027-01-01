// Run from the ASCEND-App folder: node fix-ui.cjs
const fs = require("fs");
const OWNER_EMAIL = "yashkiller00@gmail.com";
const changed = {};

const read = (file) => changed[file] ?? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
function swap(file, find, replacement) {
  const text = read(file);
  if (!text.includes(find)) throw new Error("Nothing changed. Could not find in " + file + ": " + find);
  changed[file] = text.replace(find, () => replacement);
}
if (!fs.existsSync("src/cloud.js")) throw new Error("src/cloud.js is missing. Run: node setup-cloud.cjs");
if (read("src/App.jsx").includes("useIsOwner")) { console.log("Already applied."); process.exit(0); }

// Owner button only for the owner's Google account
swap("src/App.jsx", "import { useBackButton }", "import { useIsOwner } from './lib/owner.js';\nimport { useBackButton }");
swap("src/App.jsx", "  const fx = useRef(null);", "  const isOwner = useIsOwner();\n  const fx = useRef(null);");
swap("src/App.jsx", "owner: import.meta.env.DEV && <Owner", "owner: isOwner && <Owner");

const more = "src/pages/More.jsx";
swap(more, "import Icon from", "import { useIsOwner } from '../lib/owner.js';\nimport Icon from");
swap(more, "  const hero = heroOf(state.skin);", "  const isOwner = useIsOwner();\n  const hero = heroOf(state.skin);");
swap(more, "{import.meta.env.DEV && row('owner'", "{isOwner && row('owner'");

// Adding heroes needs the dev server, so the phone shows testing tools only
const owner = "src/pages/owner/Owner.jsx";
swap(owner, '      <div className="flex gap-2">\n', '      {import.meta.env.DEV && (<>\n      <div className="flex gap-2">\n');
swap(owner, "      ))}\n    </div>\n  );\n}", "      ))}\n      </>)}\n    </div>\n  );\n}");

// Bottom bar: stay above the phone's buttons and never cover the page
const inset = "var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))";
swap("src/components/BottomNav.jsx", "calc(env(safe-area-inset-bottom, 0px) + 10px)", "calc(" + inset + " + 10px)");
changed["src/mobile.css"] = read("src/mobile.css") +
  "\n/* Keep the last items above the bottom bar */\n.app-shell .app-scroll {\n  padding-bottom: calc(7rem + " + inset + ") !important;\n}\n";

changed["src/lib/owner.js"] = `import { useEffect, useState } from 'react';
import { watchUser } from '../cloud.js';

export function useIsOwner() {
  const [owner, setOwner] = useState(false);
  useEffect(() => watchUser((user) => setOwner(!!user?.emailVerified && user.email === '${OWNER_EMAIL}')), []);
  return import.meta.env.DEV || owner;
}
`;

for (const [file, text] of Object.entries(changed)) { fs.writeFileSync(file, text); console.log("Updated " + file); }
