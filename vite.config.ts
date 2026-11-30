import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function godModeDevBridge(): Plugin {
  return {
    name: 'god-mode-dev-bridge',
    configureServer(server) {
      server.middlewares.use('/__godmode/order', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            const dir = path.resolve(process.cwd(), '.godmode_orders');
            fs.mkdirSync(dir, { recursive: true });
            const ts = new Date().toISOString().replace(/[:.]/g, '-');

            if (typeof body.imageDataUrl === 'string' && body.imageDataUrl.startsWith('data:image/png;base64,')) {
              const b64 = body.imageDataUrl.replace(/^data:image\/png;base64,/, '');
              const buf = Buffer.from(b64, 'base64');
              fs.writeFileSync(path.join(dir, 'latest.png'), buf);
              fs.writeFileSync(path.join(dir, `order_${ts}.png`), buf);
            }

            const meta = {
              createdAt: new Date().toISOString(),
              url: body.url || '',
              comments: body.comments || [],
            };
            fs.writeFileSync(path.join(dir, 'latest.json'), JSON.stringify(meta, null, 2), 'utf8');
            fs.writeFileSync(path.join(dir, `order_${ts}.json`), JSON.stringify(meta, null, 2), 'utf8');

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: err?.message || 'Error' }));
          }
        });
      });

      server.middlewares.use('/__godmode/video', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try {
            const dir = path.resolve(process.cwd(), '.godmode_orders');
            fs.mkdirSync(dir, { recursive: true });
            const buf = Buffer.concat(chunks);
            fs.writeFileSync(path.join(dir, 'latest.webm'), buf);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, size: buf.length }));
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: err?.message || 'Error' }));
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/gestao-documentos-escolas/' : '/',
  plugins: [react(), godModeDevBridge()],
  server: {
    allowedHosts: true,
  },
});
