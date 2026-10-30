import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// Release date shown as "as of" (STATS.date), fixed at build time.
	define: {
		'import.meta.env.VITE_BUILD_DATE': JSON.stringify(new Date().toISOString().slice(0, 10)),
	},
	server: {
		host: '0.0.0.0',
		port: 5173,
	},
	preview: {
		host: '0.0.0.0',
		port: 4173,
	},
});
