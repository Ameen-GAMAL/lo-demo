import { build } from 'esbuild'

await build({
  entryPoints: ['supabase-vendor-entry.js'],
  outfile: 'public/supabase-bundle.js',
  bundle: true,
  format: 'iife',
  globalName: 'LOSupabase',
  minify: true,
  target: 'es2022',
  charset: 'utf8',
})
