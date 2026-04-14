import { build } from 'esbuild'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Créer le dossier api/ s'il n'existe pas
fs.mkdirSync(path.join(__dirname, 'api'), { recursive: true })

await build({
  entryPoints: [path.join(__dirname, 'src/vercel-entry.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  outfile: path.join(__dirname, 'api/index.js'),
  external: [
    '@prisma/client',
    '.prisma/client',
  ],
  nodePaths: [path.join(__dirname, 'node_modules')],
  mainFields: ['main', 'module'],
  conditions: ['require', 'default'],
  sourcemap: false,
  minify: false,
  tsconfig: path.join(__dirname, 'tsconfig.json'),
})

console.log('Build completed: api/index.js')
