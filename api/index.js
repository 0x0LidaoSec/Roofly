// Stub — overwritten by esbuild during build (see backend/build.mjs)
export default function handler(req, res) {
  res.status(500).json({ error: 'Build not completed' })
}
