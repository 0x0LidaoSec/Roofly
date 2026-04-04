import { build } from 'esbuild'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.join(__dirname, '..')

// Créer le dossier api/ s'il n'existe pas
fs.mkdirSync(path.join(rootDir, 'api'), { recursive: true })

await build({
  entryPoints: [path.join(__dirname, 'src/vercel-entry.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: path.join(rootDir, 'api/index.js'),
  external: [
    '@prisma/client',
    '.prisma/client',
    '@better-auth/*',
    'better-auth',
    'better-auth/*',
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
