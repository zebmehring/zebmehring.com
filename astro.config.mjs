import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.zebmehring.com',
  output: 'static',
  redirects: { '/home': '/' },
});
