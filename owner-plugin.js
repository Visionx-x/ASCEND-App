// Runs only on your computer with "npm run dev". It saves what the Owner page sends into the project.
import fs from 'node:fs';
import path from 'node:path';

export default function ownerPlugin() {
  return {
    name: 'owner-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__owner', (req, res) => {
        const fail = (code, text) => { res.statusCode = code; res.end(text); };
        const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
        if (!local || req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return fail(403, 'OWNER ONLY');
        const chunks = [];
        let size = 0;
        req.on('data', (c) => { size += c.length; if (size > 8e6) req.destroy(); else chunks.push(c); });
        req.on('end', () => {
          try {
            const { action, kind, item, image, original } = JSON.parse(Buffer.concat(chunks).toString());
            if (!['heroes', 'titles'].includes(kind)) return fail(400, 'BAD REQUEST');
            const dataFile = path.resolve(server.config.root, 'src/data/custom.json');
            const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
            const list = data[kind];
            if (action === 'delete') {
              data[kind] = list.filter((x) => x.name !== item.name);
            } else {
              const at = action === 'edit' ? list.findIndex((x) => x.name === original) : list.length;
              if (at < 0) return fail(400, 'ITEM NOT FOUND');
              if (list.some((x, i) => i !== at && x.name === item.name)) return fail(400, 'NAME ALREADY USED');
              const saved = { ...list[at], ...item };
              if (kind === 'heroes') {
                saved.id = list[at]?.id ?? `hero-${Date.now()}`; // same id, so buyers keep the hero
                if (image) {
                  const match = /^data:image\/(png|webp|jpeg);base64,(.+)$/.exec(image);
                  if (!match) return fail(400, 'USE A PNG, WEBP OR JPG');
                  const folder = path.resolve(server.config.publicDir, 'heroes');
                  fs.mkdirSync(folder, { recursive: true });
                  saved.file = `${saved.id}-${Date.now()}.${match[1]}`;
                  fs.writeFileSync(path.join(folder, saved.file), Buffer.from(match[2], 'base64'));
                }
                if (!saved.file) return fail(400, 'ADD A PICTURE');
              }
              list[at] = saved;
            }
            fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
            res.end('OK');
          } catch {
            fail(500, 'COULD NOT SAVE');
          }
        });
      });
    },
  };
}
