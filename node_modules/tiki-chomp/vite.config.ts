import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gsapAutoImport } from '../3d/src/setup/vite-plugin-gsap';

const configRoot = dirname(fileURLToPath(import.meta.url));

const assetMimeTypes: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.xml': 'text/xml',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.wasm': 'application/wasm',
  '.hdr': 'application/octet-stream',
  '.glb': 'application/octet-stream',
};

function flattenPlugins(plugins: unknown): Record<string, unknown>[] {
  return (Array.isArray(plugins) ? plugins : [plugins]).flatMap((plugin) => {
    if (Array.isArray(plugin)) {
      return flattenPlugins(plugin);
    }
    if (plugin && typeof plugin === 'object') {
      return [plugin as Record<string, unknown>];
    }
    return [];
  });
}

function createServeAssetsPlugin(consumerRoot: string) {
  return {
    name: 'serve-assets',
    apply: 'serve' as const,
    configureServer(server: {
      middlewares: {
        use: (
          path: string,
          handler: (req: any, res: any, next: () => void) => void
        ) => void;
      };
    }) {
      server.middlewares.use('/assets', (req, res, next) => {
        if (!req.url) {
          return next();
        }

        const urlWithoutQuery = req.url.split('?')[0];
        const relativePath = decodeURIComponent(
          urlWithoutQuery.replace(/^\/assets/, '').replace(/^\//, '')
        );
        const assetPath = resolve(
          consumerRoot,
          '../assets/dist',
          relativePath
        );

        if (!existsSync(assetPath)) {
          console.warn(`[Vite] Asset not found: ${assetPath}`);
          return next();
        }

        const mimeType =
          assetMimeTypes[extname(assetPath)] || 'application/octet-stream';
        const fileContent = readFileSync(assetPath);
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', fileContent.length);
        res.end(fileContent);
      });
    },
  };
}

export default async (configEnv: any) => {
  const { default: makeAlohaViteConfig } = await import(
    '../kumu/config/vite.base'
  );

  const config = makeAlohaViteConfig(configRoot);
  const resolved = typeof config === 'function' ? config(configEnv) : config;
  const plugins = flattenPlugins(resolved.plugins).filter(
    (plugin) => plugin.name !== 'serve-assets'
  );

  return {
    ...resolved,
    plugins: [gsapAutoImport(), createServeAssetsPlugin(configRoot), ...plugins],
    define: {
      ...resolved.define,
      __KMS__: JSON.stringify(
        process.env.KMS === '1' || process.env.KMS === 'true'
      ),
    },
  };
};
