import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from 'tailwindcss';
import postcssPresetEnv from 'postcss-preset-env';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default {
  plugins: [
    postcssPresetEnv,
    tailwindcss({ config: resolve(__dirname, 'tailwind.config.js') }),
  ],
};
