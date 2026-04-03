import { build } from 'esbuild'

await build({
  entryPoints: ['api/entry.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: 'api/index.js',
  external: [
    '@prisma/client',
    '.prisma/client',
  ],
  banner: {
    js: `import { createRequire } from 'module'; const require = createRequire(import.meta.url);`,
  },
  mainFields: ['module', 'main'],
  conditions: ['import', 'default'],
  sourcemap: false,
  minify: false,
})

console.log('Build completed: api/index.js')
