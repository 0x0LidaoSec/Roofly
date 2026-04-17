import { Router, Request, Response } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { supabase, STORAGE_BUCKET } from '../lib/supabase'
import multer from 'multer'
import path from 'path'

const router = Router()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

router.use(requireAuth)

// POST /api/upload — upload d'un fichier vers Supabase Storage
router.post('/', upload.single('file'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Aucun fichier fourni' })
      return
    }

    const ext = (path.extname(req.file.originalname) || '').toLowerCase()
    const safeExt = /^\.[a-z0-9]{2,5}$/.test(ext) ? ext : ''
    const filename = `${req.user!.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filename, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      })

    if (error) {
      console.error('[upload] Supabase error:', error)
      res.status(500).json({ error: error.message || 'Erreur lors de l\'upload' })
      return
    }

    const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path)
    res.json({ url: urlData.publicUrl })
  } catch (error) {
    console.error('[upload] Unexpected error:', error)
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erreur lors de l\'upload' })
  }
})

export default router
