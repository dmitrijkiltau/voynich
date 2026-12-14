import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
			},
			adapter: adapter(),
			// `$lib` is no longer built in (SvelteKit 3).
			alias: { $lib: 'src/lib' },
			csp: {
				mode: 'auto',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'script-src-attr': ['unsafe-inline'],
					'style-src': ['self'],
					'style-src-attr': ['unsafe-inline'],
					'frame-ancestors': ['none'],
					'form-action': ['self'],
					'base-uri': ['self'],
					'upgrade-insecure-requests': true,
					'block-all-mixed-content': true
				}
			}
		})
	],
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
