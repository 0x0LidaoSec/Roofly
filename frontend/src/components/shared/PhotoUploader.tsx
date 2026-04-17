import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X, GripVertical } from 'lucide-react'
import { uploadService } from '../../services/upload.service'

interface PhotoUploaderProps {
  value: string[]
  onChange: (photos: string[]) => void
  max?: number
  label?: string
  hint?: string
}

export function PhotoUploader({ value, onChange, max = 10, label, hint }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dragIndex = useRef<number | null>(null)

  const remaining = Math.max(0, max - value.length)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const picked = Array.from(files).slice(0, remaining)
    if (picked.length === 0) return
    setError(null)
    setUploading(true)
    try {
      const urls = await uploadService.uploadMany(picked)
      onChange([...value, ...urls])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Echec de l\'upload')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const removeAt = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx))
  }

  const handleDrop = (target: number) => {
    const from = dragIndex.current
    dragIndex.current = null
    if (from == null || from === target) return
    const next = [...value]
    const [moved] = next.splice(from, 1)
    next.splice(target, 0, moved)
    onChange(next)
  }

  return (
    <div>
      {label && (
        <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2">
          {label}
        </label>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {value.map((url, idx) => (
          <div
            key={url}
            draggable
            onDragStart={() => { dragIndex.current = idx }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
          >
            <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
            {idx === 0 && (
              <span className="absolute top-2 left-2 text-[9px] font-semibold tracking-wider uppercase bg-[#1E3A5F] text-white px-2 py-1 rounded-md shadow-sm">
                Principale
              </span>
            )}
            <button
              type="button"
              onClick={() => removeAt(idx)}
              className="absolute top-2 right-2 w-7 h-7 grid place-items-center bg-white/90 backdrop-blur rounded-full shadow hover:bg-white transition-all opacity-0 group-hover:opacity-100"
              aria-label="Retirer"
            >
              <X className="w-3.5 h-3.5 text-gray-700" />
            </button>
            <span className="absolute bottom-2 left-2 flex items-center gap-1 text-[10px] text-white/90 bg-black/40 backdrop-blur px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-3 h-3" /> Glisser
            </span>
          </div>
        ))}

        {remaining > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-[#1E3A5F]/50 hover:bg-gray-50 text-gray-400 hover:text-[#1E3A5F] flex flex-col items-center justify-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-[10px] font-medium">Envoi...</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-wide uppercase">Ajouter</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      {hint && !error && (
        <p className="text-[11px] text-gray-400 mt-2">
          {hint} — {value.length}/{max}
        </p>
      )}
    </div>
  )
}
