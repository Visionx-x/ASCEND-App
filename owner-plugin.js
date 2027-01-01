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
            const { action, kind, item, image } = JSON.parse(Buffer.concat(chunks).toString());
            if (!['heroes', 'titles'].includes(kind)) return fail(400, 'BAD REQUEST');
            const dataFile = path.resolve(server.config.root, 'src/data/custom.json');
            const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
            if (action === 'delete') {
              data[kind] = data[kind].filter((x) => x.name !== item.name);
            } else {
              if (data[kind].some((x) => x.name === item.name)) return fail(400, 'NAME ALREADY USED');
              if (kind === 'heroes') {
                const match = /^data:image\/(png|webp|jpeg);base64,(.+)$/.exec(image || '');
                if (!match) return fail(400, 'USE A PNG, WEBP OR JPG');
                const id = `hero-${Date.now()}`;
                const folder = path.resolve(server.config.publicDir, 'heroes');
                fs.mkdirSync(folder, { recursive: true });
                fs.writeFileSync(path.join(folder, `${id}.${match[1]}`), Buffer.from(match[2], 'base64'));
                data.heroes.push({ ...item, id, file: `${id}.${match[1]}` });
              } else {
                data.titles.push({ name: item.name, rarity: item.rarity, price: item.price });
              }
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
