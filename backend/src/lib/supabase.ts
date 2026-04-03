import { createClient } from '@supabase/supabase-js'

// Client Supabase pour le stockage de fichiers (photos, documents)
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export const STORAGE_BUCKET = 'roofly-files'
