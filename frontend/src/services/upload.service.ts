import api from './api'

// Limite front (le backend limite aussi cote multer a 10 Mo)
export const MAX_FILE_SIZE = 10 * 1024 * 1024
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

export const uploadService = {
  /**
   * Upload d'un fichier vers Supabase Storage via le backend.
   * Retourne l'URL publique.
   */
  uploadFile: async (file: File): Promise<string> => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      throw new Error('Format non supporte — utilisez JPG, PNG, WEBP ou AVIF')
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('Fichier trop lourd — 10 Mo max')
    }
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<{ url: string }>('/api/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000,
    })
    return data.url
  },

  /**
   * Upload sequentiel de plusieurs fichiers — renvoie les URL dans l'ordre.
   * Sequentiel (pas Promise.all) pour eviter de saturer le lambda Supabase.
   */
  uploadMany: async (files: File[]): Promise<string[]> => {
    const urls: string[] = []
    for (const file of files) {
      urls.push(await uploadService.uploadFile(file))
    }
    return urls
  },
}
