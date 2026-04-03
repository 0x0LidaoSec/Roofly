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

    const ext = path.extname(req.file.originalname)
    const filename = `${req.user!.id}/${Date.now()}${ext}`

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filename, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      })

    if (error) {
      res.status(500).json({ error: 'Erreur lors de l\'upload' })
      return
    }

    const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path)
    res.json({ url: urlData.publicUrl })
  } catch (_error) {
    res.status(500).json({ error: 'Erreur lors de l\'upload' })
  }
})

export default router
