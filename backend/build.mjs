import { build } from 'esbuild'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.join(__dirname, '..')

await build({
  entryPoints: [path.join(rootDir, 'api/entry.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: path.join(rootDir, 'api/index.js'),
  external: [
    '@prisma/client',
    '.prisma/client',
  ],
  nodePaths: [path.join(__dirname, 'node_modules')],
  banner: {
    js: `import { createRequire } from 'module'; const require = createRequire(import.meta.url);`,
  },
  mainFields: ['module', 'main'],
  conditions: ['import', 'default'],
  sourcemap: false,
  minify: false,
  tsconfig: path.join(__dirname, 'tsconfig.json'),
})

console.log('Build completed: api/index.js')
