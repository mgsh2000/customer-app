'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ZoomIn, X, ChevronRight, Info } from 'lucide-react'
import { galleryApi } from '@/lib/api'

interface GalleryImage {
  id:          number
  url:         string
  title?:      string
  description?: string
  category?:   string
}

// ── placeholder برای عکس‌های پیش‌فرض ──
const DEFAULT_IMAGES: GalleryImage[] = [
  { id: -1, url: '/images/default-1.jpg', title: 'فضای کافه',    category: 'فضا'      },
  { id: -2, url: '/images/default-2.jpg', title: 'قهوه',         category: 'نوشیدنی'  },
  { id: -3, url: '/images/default-3.jpg', title: 'شیرینی',       category: 'خوراکی'   },
  { id: -4, url: '/images/default-4.jpg', title: 'میزها',        category: 'فضا'      },
  { id: -5, url: '/images/default-5.jpg', title: 'لاته آرت',     category: 'نوشیدنی'  },
  { id: -6, url: '/images/default-6.jpg', title: 'ویترین',       category: 'فضا'      },
]

const PLACEHOLDER_SRC = (title: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="400" height="400" fill="%232a2a2a"/>
      <text x="50%" y="45%" text-anchor="middle" fill="%23c8a97e" font-size="48" dy=".3em">☕</text>
      <text x="50%" y="65%" text-anchor="middle" fill="%23666" font-size="18" dy=".3em">${title}</text>
    </svg>`
  )}`

export default function GallerySection() {
  const [images,   setImages]   = useState<GalleryImage[]>([])
  const [loading,  setLoading]  = useState(true)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [showInfo, setShowInfo] = useState(false)

  useEffect(() => {
    galleryApi.list()
      .then(r => {
        const data = r.data as GalleryImage[]
        // اگر کمتر از ۶ عکس بود، placeholder اضافه کن
        if (data.length < 6) {
          const needed = 6 - data.length
          setImages([...data, ...DEFAULT_IMAGES.slice(0, needed)])
        } else {
          setImages(data.slice(0, 6))
        }
      })
      .catch(() => setImages(DEFAULT_IMAGES))
      .finally(() => setLoading(false))
  }, [])

  const previewImages = images.slice(0, 6)

  const currentIndex = lightbox !== null
    ? previewImages.findIndex(img => img.id === lightbox)
    : -1

  const open  = (id: number) => { setLightbox(id); setShowInfo(false); document.body.style.overflow = 'hidden' }
  const close = ()           => { setLightbox(null); document.body.style.overflow = '' }
  const prev  = (e: React.MouseEvent) => { e.stopPropagation(); if (currentIndex > 0) setLightbox(previewImages[currentIndex - 1].id) }
  const next  = (e: React.MouseEvent) => { e.stopPropagation(); if (currentIndex < previewImages.length - 1) setLightbox(previewImages[currentIndex + 1].id) }

  const currentImage = currentIndex !== -1 ? previewImages[currentIndex] : null

  if (loading) {
    return (
      <section className="px-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">گالری</h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="px-4 space-y-3">
      {/* هدر */}
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-lg">گالری</h2>
        <Link
          href="/gallery"
          className="text-[#c8a97e] text-sm flex items-center gap-1 hover:underline"
        >
          بیشتر <ChevronLeft size={16} />
        </Link>
      </div>

      {/* گرید */}
      <div className="grid grid-cols-3 gap-2">
        {previewImages.map((img, i) => (
          <button
            key={img.id}
            onClick={() => open(img.id)}
            className="relative aspect-square rounded-xl overflow-hidden group"
          >
            <img
              src={img.url}
              alt={img.title || ''}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              onError={e => {
                (e.target as HTMLImageElement).src = PLACEHOLDER_SRC(img.title || '')
              }}
            />

            {/* overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center">
              <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={22} />
            </div>

            {/* عنوان روی عکس */}
            {img.title && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-white text-xs font-medium truncate">{img.title}</p>
              </div>
            )}

            {/* دکمه بیشتر در خانه آخر */}
            {i === 5 && (
              <Link
                href="/gallery"
                onClick={e => e.stopPropagation()}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-1 hover:bg-black/70 transition-colors"
              >
                <span className="text-white font-bold text-lg">+</span>
                <span className="text-gray-300 text-xs">مشاهده همه</span>
              </Link>
            )}
          </button>
        ))}
      </div>

      {/* ── Lightbox ── */}
      {lightbox !== null && currentImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col"
          onClick={close}
        >
          {/* هدر */}
          <div
            className="flex items-center justify-between px-4 py-3"
            onClick={e => e.stopPropagation()}
          >
            <button onClick={close} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
              <X size={20} className="text-white" />
            </button>
            <span className="text-gray-400 text-sm">
              {currentIndex + 1} / {previewImages.length}
            </span>
            {currentImage.description && (
              <button
                onClick={() => setShowInfo(p => !p)}
                className={`p-2 rounded-xl transition-colors ${showInfo ? 'bg-[#c8a97e]/20 text-[#c8a97e]' : 'bg-white/10 hover:bg-white/20 text-white'}`}
              >
                <Info size={18} />
              </button>
            )}
          </div>

          {/* تصویر */}
          <div
            className="flex-1 flex items-center justify-center px-4 relative"
            onClick={e => e.stopPropagation()}
          >
            <button onClick={prev} disabled={currentIndex === 0} className="absolute right-2 p-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 rounded-xl transition-colors z-10">
              <ChevronRight size={24} className="text-white" />
            </button>

            <img
              key={currentImage.id}
              src={currentImage.url}
              alt={currentImage.title || ''}
              className="max-h-[65dvh] max-w-full object-contain rounded-2xl"
              onError={e => {
                (e.target as HTMLImageElement).src = PLACEHOLDER_SRC(currentImage.title || '')
              }}
            />

            <button onClick={next} disabled={currentIndex === previewImages.length - 1} className="absolute left-2 p-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 rounded-xl transition-colors z-10">
              <ChevronLeft size={24} className="text-white" />
            </button>
          </div>

          {/* عنوان و توضیحات */}
          <div
            className="px-4 pb-3 space-y-2"
            onClick={e => e.stopPropagation()}
          >
            {currentImage.title && (
              <p className="text-white font-semibold text-center">
                {currentImage.title}
              </p>
            )}
            {showInfo && currentImage.description && (
              <div className="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-3 mx-auto max-w-sm">
                <p className="text-gray-300 text-sm text-center">
                  {currentImage.description}
                </p>
              </div>
            )}
          </div>

          {/* تامبنیل */}
          <div
            className="px-4 pb-6 overflow-x-auto no-scrollbar"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex gap-2 w-max mx-auto">
              {previewImages.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => { setLightbox(img.id); setShowInfo(false) }}
                  className={`w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 transition-all ${i === currentIndex ? 'ring-2 ring-[#c8a97e] opacity-100' : 'opacity-40 hover:opacity-70'}`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_SRC('') }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}