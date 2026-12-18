import { resolve } from 'path';
import { loadEnv, UserConfigExport } from 'vite';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
} from 'fs';
import { createHtmlPlugin } from 'vite-plugin-html';
import { viteStaticCopy } from 'vite-plugin-static-copy';

export function makeAlohaViteConfig(consumerRoot: string): UserConfigExport {
  // Read package.json for version info (consumer project)
  const packageJson = JSON.parse(
    readFileSync(resolve(consumerRoot, 'package.json'), 'utf-8')
  );

  // Kumu package version (from embedded lib within consumer project)
  let kumuVersion = '';
  try {
    const kumuPackageJsonPath = resolve(
      consumerRoot,
      '../kumu/package.json'
    );
    const kumuPackageJson = JSON.parse(
      readFileSync(kumuPackageJsonPath, 'utf-8')
    );
    kumuVersion = kumuPackageJson.version;
  } catch (error) {
    console.error('Error reading Kumu package.json:', error);
    kumuVersion = '?';
  }

  // 3D package version (optional)
  let threedVersion = '';
  try {
    const threedPackageJsonPath = resolve(
      consumerRoot,
      '../3d/package.json'
    );
    const threedPackageJson = JSON.parse(
      readFileSync(threedPackageJsonPath, 'utf-8')
    );
    threedVersion = threedPackageJson.version;
  } catch (error) {
    console.error('Error reading 3D package.json:', error);
    threedVersion = '?';
  }

  const fullVersion = `K${kumuVersion}${threedVersion !== '' ? `_3D${threedVersion}` : ''}_G${packageJson.version}`;

  const hasFiles = (path: string): boolean => {
    if (!existsSync(path)) return false;

    return readdirSync(path, { withFileTypes: true }).some((entry) => {
      const entryPath = resolve(path, entry.name);
      return entry.isDirectory() ? hasFiles(entryPath) : entry.isFile();
    });
  };

  return (({ mode }: any) => {
    const env = loadEnv(mode, consumerRoot, '');
    const isDebug = mode !== 'production' && mode !== 'staging';
    const isProduction = mode === 'production';
    const provider = process.env.PROVIDER || env.PROVIDER || 'hacksaw';

    return {
      root: consumerRoot,
      base: './',
      publicDir: false,

      build: {
        outDir: `build/${packageJson.name}`,
        emptyOutDir: true,
        sourcemap: !isProduction,
        minify: !isDebug,
        target: 'es6',
        cssCodeSplit: false,
        rollupOptions: {
          input: {
            main: resolve(consumerRoot, 'index.html'),
          },
          output: {
            format: 'iife',
            inlineDynamicImports: true,
            entryFileNames: '[name].js',
            chunkFileNames: '[name].js',
            assetFileNames: '[name].[ext]',
            // manualChunks: (id: string) => {
            //   if (id.includes('@babylonjs')) {
            //     return 'babylon';
            //   }
            //   if (id.includes('node_modules')) {
            //     return 'vendors';
            //   }
            //   if (id.includes('lib/aloha-kumu')) {
            //     return 'kumu';
            //   }
            //   if (id.includes('src/3d')) {
            //     return '3d';
            //   }
            //   return undefined;
            // },
          },
        },
      },

      server: {
        port: 8556,
        host: true,
        open: false,
      },

      resolve: {
        alias: [
          {
            find: '@kumu',
            replacement: resolve(consumerRoot, '../kumu/src'),
          },
          {
            find: '@hacksaw',
            replacement: resolve(consumerRoot, '../hacksaw/src'),
          },
          {
            find: '@assets',
            replacement: resolve(consumerRoot, '../assets/dist'),
          },
          {
            find: '@3d',
            replacement: resolve(consumerRoot, '../3d/src'),
          },
          {
            find: '@game',
            replacement: resolve(consumerRoot, './src'),
          },
        ],
        extensions: ['.ts', '.js', '.json', '.mjs', '.html.ejs'],
        dedupe: [
          'pixi.js',
          'howler',
          'gsap',
          // Babylon keeps module-level singletons (ShaderStore shader chunks,
          // node-material block type registry, EngineStore). The `@3d` module and
          // the game can resolve @babylonjs/* through different importer paths
          // (barrel vs deep imports), which risks loading two physical copies and
          // splitting those registries. Dedupe forces a single instance
          // regardless of importer location.
          '@babylonjs/core',
          '@babylonjs/gui',
          '@babylonjs/loaders',
          '@babylonjs/materials',
          '@babylonjs/serializers',
          '@babylonjs/gui-editor',
          '@babylonjs/inspector',
          '@babylonjs/node-editor',
        ],
      },

      assetsInclude: ['**/*.json'],

      define: {
        __PROVIDER__: JSON.stringify(provider),
        __DEBUG__: JSON.stringify(mode === 'development'),
        __STAGING__: JSON.stringify(mode === 'staging'),
        __PRODUCTION__: JSON.stringify(mode === 'production'),
        __KMS__: JSON.stringify(false),
        __ENABLE_LOGS__: JSON.stringify(false), // Force logs (in prod)
        __NODE_ENV__: JSON.stringify(mode),
        __GAMENAME__: JSON.stringify(packageJson.name),
        __KUMU_VERSION__: JSON.stringify(kumuVersion),
        __THREED_VERSION__: JSON.stringify(threedVersion),
        __GAME_VERSION__: JSON.stringify(packageJson.version),
        __FULL_VERSION__: JSON.stringify(fullVersion),
      },

      css: {
        postcss: resolve(consumerRoot, 'postcss.config.cjs'),
      },

      json: {
        namedExports: false,
        stringify: false,
      },

      plugins: [
        createHtmlPlugin({
          inject: {
            data: {
              fullVersion: fullVersion,
              isDebug: mode === 'development',
            },
          },
        }),

        // Dev server middleware to serve built assets under /assets/
        {
          name: 'serve-assets',
          apply: 'serve',
          configureServer(server) {
            server.middlewares.use('/assets', (req, res, next) => {
              if (!req.url) return next();

              // Remove query parameters and /assets prefix, then serve from built assets.
              const urlWithoutQuery = req.url.split('?')[0];
              const relativePath = decodeURIComponent(
                urlWithoutQuery.replace(/^\/assets/, '').replace(/^\//, '')
              );
              const assetPath = resolve(
                consumerRoot,
                '../assets/dist',
                relativePath
              );

              if (existsSync(assetPath)) {
                // Serve the file directly instead of using @fs
                const fs = require('fs');
                const path = require('path');
                const ext = path.extname(assetPath);
                const mimeTypes = {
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

                const mimeType =
                  (mimeTypes as any)[ext] || 'application/octet-stream';
                const fileContent = fs.readFileSync(assetPath);

                res.setHeader('Content-Type', mimeType);
                res.setHeader('Content-Length', fileContent.length);
                res.end(fileContent);
                return;
              } else {
                console.warn(`[Vite] Asset not found: ${assetPath}`);
              }

              next();
            });
          },
        },

        // Build plugin to copy assets to build output under assets/
        viteStaticCopy({
          targets: [
            {
              src: '../assets/dist/atlas/**/*',
              dest: 'assets/atlas',
              dir: 'atlas',
            },
            {
              src: '../assets/dist/css/**/*',
              dest: 'assets/css',
              dir: 'css',
            },
            {
              src: '../assets/dist/static/**/*',
              dest: 'assets/static',
              dir: 'static',
            },
            {
              src: '../assets/dist/audio/**/*',
              dest: 'assets/audio',
              dir: 'audio',
            },
            {
              src: '../assets/dist/cgi/**/**/*',
              dest: 'assets/cgi',
              dir: 'cgi',
            },
            // i18n: copied by selective-assets-build into assets/i18n with locale folders preserved
            // (vite-plugin-static-copy defaults to structured:false and would flatten en-us/en-us.json)
          ]
            .filter((target) =>
              hasFiles(resolve(consumerRoot, '../assets/dist', target.dir))
            )
            .map(({ dir, ...target }) => target),
        }),

        // Plugin to handle .html.ejs files
        {
          name: 'ejs-js-modules',
          load(id: string) {
            if (id.endsWith('.html.ejs')) {
              try {
                const templateSource = readFileSync(id, 'utf-8');
                return `export default ${JSON.stringify(templateSource)};`;
              } catch (error) {
                console.error(
                  `[ejs-js-modules] Error loading EJS template ${id}:`,
                  error
                );
                return `export default '<div style="color: red; padding: 10px; border: 1px solid red;">Error loading template: ${id}</div>';`;
              }
            }
          },
        },

        // Dev-only plugin to serve built assets directly from dist
        (() => {
          const allowedDirsDev = [
            'atlas',
            'css',
            'font',
            'static',
            'audio',
            'cgi',
            'i18n',
            'snd',
          ];
          return {
            name: 'selective-assets-dev',
            apply: 'serve',
            configureServer(server) {
              server.middlewares.use((req, res, next) => {
                if (!req.url) return next();

                const urlPath = decodeURIComponent(req.url.split('?')[0]);
                const pathParts = urlPath.split('/').filter(Boolean);

                if (
                  pathParts.length > 0 &&
                  allowedDirsDev.includes(pathParts[0])
                ) {
                  const assetPath = resolve(
                    consumerRoot,
                    '../assets/dist',
                    pathParts.join('/')
                  );

                  if (existsSync(assetPath)) {
                    req.url = `/@fs/${assetPath}`;
                  } else {
                    console.warn(`[Vite] Asset not found: ${assetPath}`);
                  }
                }

                next();
              });
            },
          };
        })(),

        // Build-only plugin to copy selected asset directories (excluding snd)
        (() => {
          const allowedDirsBuild = [
            'atlas',
            'css',
            'font',
            'static',
            'audio',
            'cgi',
            'i18n',
          ];
          let resolvedOutDir = resolve(
            consumerRoot,
            `build/${packageJson.name}`
          );
          return {
            name: 'selective-assets-build',
            apply: 'build',
            configResolved(config) {
              resolvedOutDir = resolve(config.root, config.build.outDir);
            },
            writeBundle() {
              allowedDirsBuild.forEach((dir) => {
                const srcPath = resolve(consumerRoot, '../assets/dist', dir);
                const destPath =
                  dir === 'i18n'
                    ? resolve(resolvedOutDir, 'assets', 'i18n')
                    : resolve(resolvedOutDir, dir);
                try {
                  if (existsSync(srcPath)) {
                    cpSync(srcPath, destPath, { recursive: true });
                  }
                } catch (error) {
                  console.log(
                    `Skipping ${dir} directory (not found or copy failed)`
                  );
                }
              });
            },
          };
        })(),

        // Build-only plugin to place the compiled entry files into the Hacksaw
        // project structure (repo-root `extrafiles/`) that the docker container
        // / client-build pipeline assembles into `web/html`. This mirrors what
        // the hot-reload dev script writes for its loader files, but with the
        // real bundle, so `aloha:build:code:*` produces a deployable game. Asset
        // directories are handled separately by `aloha:build:assets:*`.
        (() => {
          const projectRoot = resolve(consumerRoot, '..', '..');
          const defaultOutDir = resolve(
            consumerRoot,
            `build/${packageJson.name}`
          );
          let resolvedOutDir = defaultOutDir;
          const extrafilesJs = resolve(projectRoot, 'extrafiles', 'js');
          const extrafilesStyles = resolve(
            projectRoot,
            'extrafiles',
            'stylesheets'
          );
          const syncFile = (src: string, destDir: string): void => {
            if (!existsSync(src)) return;
            mkdirSync(destDir, { recursive: true });
            cpSync(src, resolve(destDir, src.split('/').at(-1) as string), {
              force: true,
            });
          };
          return {
            name: 'sync-entry-to-hacksaw',
            apply: 'build',
            configResolved(config) {
              resolvedOutDir = resolve(config.root, config.build.outDir);
            },
            closeBundle() {
              if (resolvedOutDir !== defaultOutDir) {
                return;
              }
              // Keep sourcemaps out of extrafiles/js: the Hacksaw template
              // injects every file in that folder as a script tag.
              rmSync(resolve(extrafilesJs, 'main.js.map'), { force: true });
              syncFile(resolve(resolvedOutDir, 'main.js'), extrafilesJs);
              syncFile(resolve(resolvedOutDir, 'style.css'), extrafilesStyles);
              console.log(
                `[aloha] Synced compiled entry files into ${extrafilesJs} and ${extrafilesStyles}`
              );
            },
          };
        })(),
      ],

      optimizeDeps: {
        include: [
          'pixi.js',
          'gsap',
          'howler',
          'axios',
          '@babylonjs/core',
          '@babylonjs/gui',
          '@babylonjs/loaders',
          '@babylonjs/materials',
          '@babylonjs/serializers',
          'eventemitter3',
        ],
        force: isDebug,
      },
    };
  }) as unknown as UserConfigExport;
}

export default makeAlohaViteConfig;
