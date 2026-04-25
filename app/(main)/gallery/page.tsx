'use client'
import { useEffect, useState } from 'react'
import { galleryApi } from '@/lib/api'
import Link from 'next/link'
import { ArrowRight, ZoomIn, X, ChevronLeft, ChevronRight, Info } from 'lucide-react'

interface GalleryImage {
  id:           number
  url:          string
  title?:       string
  description?: string
  category?:    string
}

const DEFAULT_IMAGES: GalleryImage[] = [
  { id: -1, url: '/images/default-1.jpg', title: 'فضای کافه',  category: 'فضا'     },
  { id: -2, url: '/images/default-2.jpg', title: 'قهوه',        category: 'نوشیدنی' },
  { id: -3, url: '/images/default-3.jpg', title: 'شیرینی',      category: 'خوراکی'  },
  { id: -4, url: '/images/default-4.jpg', title: 'میزها',       category: 'فضا'     },
  { id: -5, url: '/images/default-5.jpg', title: 'لاته آرت',    category: 'نوشیدنی' },
  { id: -6, url: '/images/default-6.jpg', title: 'ویترین',      category: 'فضا'     },
]

const PLACEHOLDER = (t = '') =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="400" height="400" fill="%232a2a2a"/>
      <text x="50%" y="45%" text-anchor="middle" fill="%23c8a97e" font-size="48" dy=".3em">☕</text>
      <text x="50%" y="65%" text-anchor="middle" fill="%23666" font-size="18" dy=".3em">${t}</text>
    </svg>`
  )}`

export default function GalleryPage() {
  const [images,   setImages]   = useState<GalleryImage[]>([])
  const [loading,  setLoading]  = useState(true)
  const [category, setCategory] = useState('همه')
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [showInfo, setShowInfo] = useState(false)

  useEffect(() => {
    galleryApi.list()
      .then(r => {
        const data = r.data as GalleryImage[]
        if (data.length === 0) setImages(DEFAULT_IMAGES)
        else setImages(data)
      })
      .catch(() => setImages(DEFAULT_IMAGES))
      .finally(() => setLoading(false))
  }, [])

  // دسته‌بندی‌های موجود
  const categories = ['همه', ...Array.from(new Set(images.map(i => i.category).filter(Boolean)))] as string[]

  const filtered = category === 'همه'
    ? images
    : images.filter(i => i.category === category)

  const currentIndex = lightbox !== null
    ? filtered.findIndex(i => i.id === lightbox)
    : -1

  const open  = (id: number) => { setLightbox(id); setShowInfo(false); document.body.style.overflow = 'hidden' }
  const close = ()           => { setLightbox(null); document.body.style.overflow = '' }
  const prev  = () => { if (currentIndex > 0) { setLightbox(filtered[currentIndex - 1].id); setShowInfo(false) } }
  const next  = () => { if (currentIndex < filtered.length - 1) { setLightbox(filtered[currentIndex + 1].id); setShowInfo(false) } }

  const current = currentIndex !== -1 ? filtered[currentIndex] : null

  return (
    <div className="px-4 pt-6 pb-8 space-y-5">

      {/* هدر */}
      <div className="flex items-center gap-3">
        <Link href="/" className="p-2 bg-[#2a2a2a] rounded-xl hover:bg-[#3a3a3a] transition-colors">
          <ArrowRight size={20} />
        </Link>
        <h1 className="text-xl font-bold">گالری تصاویر</h1>
        <span className="text-sm text-gray-500 mr-1">({images.length} تصویر)</span>
      </div>

      {/* فیلتر */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${category === cat ? 'bg-[#c8a97e] text-black' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* گرید */}
      {loading ? (
        <div className="grid grid-cols-3 gap-2">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">تصویری یافت نشد</div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {filtered.map((img, i) => (
            <button
              key={img.id}
              onClick={() => open(img.id)}
              className="relative aspect-square rounded-xl overflow-hidden group"
            >
              <img
                src={img.url}
                alt={img.title || ''}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER(img.title) }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center">
                <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={22} />
              </div>
              {/* عنوان روی عکس */}
              {img.title && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-white text-xs font-medium truncate">{img.title}</p>
                </div>
              )}
              <div className="absolute bottom-1.5 left-1.5 bg-black/50 backdrop-blur-sm rounded-md px-1.5 py-0.5">
                <span className="text-white text-[10px]">{i + 1}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ── Lightbox ── */}
      {lightbox !== null && current && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col" onClick={close}>

          {/* هدر */}
          <div className="flex items-center justify-between px-4 py-3" onClick={e => e.stopPropagation()}>
            <button onClick={close} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl">
              <X size={20} className="text-white" />
            </button>
            <span className="text-gray-400 text-sm">{currentIndex + 1} / {filtered.length}</span>
            {current.description && (
              <button
                onClick={() => setShowInfo(p => !p)}
                className={`p-2 rounded-xl transition-colors ${showInfo ? 'bg-[#c8a97e]/20 text-[#c8a97e]' : 'bg-white/10 text-white'}`}
              >
                <Info size={18} />
              </button>
            )}
            {!current.description && <div className="w-10" />}
          </div>

          {/* تصویر */}
          <div className="flex-1 flex items-center justify-center px-4 relative" onClick={e => e.stopPropagation()}>
            <button onClick={prev} disabled={currentIndex === 0} className="absolute right-2 p-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 rounded-xl z-10">
              <ChevronRight size={24} className="text-white" />
            </button>
            <img
              key={current.id}
              src={current.url}
              alt={current.title || ''}
              className="max-h-[65dvh] max-w-full object-contain rounded-2xl"
              onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER(current.title) }}
            />
            <button onClick={next} disabled={currentIndex === filtered.length - 1} className="absolute left-2 p-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 rounded-xl z-10">
              <ChevronLeft size={24} className="text-white" />
            </button>
          </div>

          {/* عنوان + توضیحات */}
          <div className="px-6 pb-3 space-y-2" onClick={e => e.stopPropagation()}>
            {current.title && (
              <p className="text-white font-semibold text-center">{current.title}</p>
            )}
            {showInfo && current.description && (
              <div className="bg-black/50 backdrop-blur-sm rounded-xl px-4 py-3">
                <p className="text-gray-300 text-sm text-center">{current.description}</p>
              </div>
            )}
          </div>

          {/* تامبنیل */}
          <div className="px-4 pb-6 overflow-x-auto no-scrollbar" onClick={e => e.stopPropagation()}>
            <div className="flex gap-2 w-max mx-auto">
              {filtered.map((img, i) => (
                <button key={img.id} onClick={() => { setLightbox(img.id); setShowInfo(false) }}
                  className={`w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 transition-all ${i === currentIndex ? 'ring-2 ring-[#c8a97e] opacity-100' : 'opacity-40 hover:opacity-70'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER('') }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}