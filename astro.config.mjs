import { defineConfig } from 'astro/config';
import { clinic } from './src/data/clinic.ts';

export default defineConfig({
  site: clinic.origin,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
});
