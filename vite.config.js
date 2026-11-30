import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { teluguTtsPlugin } from './server/ttsPlugin.js';
import { authPlugin } from './server/authPlugin.js';

export default defineConfig({
  plugins: [react(), tailwindcss(), teluguTtsPlugin(), authPlugin()],
});
