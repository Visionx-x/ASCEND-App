import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import ownerPlugin from './owner-plugin.js';

export default defineConfig({ base: './', plugins: [react(), ownerPlugin()] });