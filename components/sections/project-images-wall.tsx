"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from "lucide-react"
import { getProjectGalleryImages, type ProjectGalleryImage } from "@/lib/firebase"

const INITIAL_COUNT = 12
const LOAD_STEP = 12
const skeletonHeights = ["h-72", "h-96", "h-64", "h-80", "h-[26rem]", "h-72", "h-80", "h-64"]

/* ------------------------------------------------------------------ */
/* One gallery tile: natural aspect ratio, fades in when loaded        */
/* ------------------------------------------------------------------ */
function GalleryTile({
  image,
  index,
  onOpen,
}: {
  image: ProjectGalleryImage
  index: number
  onOpen: () => void
}) {
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // handles images that are already cached before React attaches onLoad
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true)
  }, [])

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View project photo ${index + 1}`}
      className="group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-[3px] bg-[#e9e3d5] text-left shadow-[0_1px_2px_rgba(43,34,24,0.08),0_8px_24px_-12px_rgba(43,34,24,0.25)] outline-none transition-shadow duration-500 hover:shadow-[0_2px_4px_rgba(43,34,24,0.1),0_24px_48px_-16px_rgba(43,34,24,0.4)] focus-visible:ring-2 focus-visible:ring-[#a8884f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f2eb]"
    >
      <div className={loaded ? "" : "min-h-[260px] animate-pulse"}>
        <img
          ref={imgRef}
          src={image.url}
          alt={`Project photo ${index + 1}`}
          loading={index < 4 ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`block h-auto w-full transition-all duration-700 ease-out group-hover:scale-[1.035] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* hover veil */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1c150d]/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      <div className="absolute flex items-center justify-between text-white transition-all duration-500 translate-y-2 opacity-0 pointer-events-none bottom-3 left-4 right-4 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        <span className="text-sm tracking-wide font-playfair">View project</span>
        <Maximize2 className="w-4 h-4" />
      </div>
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Full-screen viewer                                                  */
/* ------------------------------------------------------------------ */
function Lightbox({
  images,
  index,
  onClose,
  onChange,
}: {
  images: ProjectGalleryImage[]
  index: number
  onClose: () => void
  onChange: (next: number) => void
}) {
  const reduceMotion = useReducedMotion()
  const total = images.length
  const image = images[index]

  const prev = useCallback(() => onChange((index - 1 + total) % total), [index, total, onChange])
  const next = useCallback(() => onChange((index + 1) % total), [index, total, onChange])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
    }
    window.addEventListener("keydown", onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose, prev, next])

  // preload neighbours so arrow navigation feels instant
  useEffect(() => {
    ;[images[(index + 1) % total], images[(index - 1 + total) % total]].forEach((img) => {
      if (img) {
        const preload = new Image()
        preload.src = img.url
      }
    })
  }, [index, images, total])

  if (!image) return null

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Project photo viewer"
      className="fixed inset-0 z-50 flex flex-col bg-[#120d08]/95 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      onClick={onClose}
    >
      {/* top bar */}
      <div className="flex items-center justify-between px-5 py-4 text-white/80" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm tracking-widest font-playfair">
          {index + 1} <span className="text-white/40">/ {total}</span>
        </span>
        <div className="flex items-center gap-1">
          <a
            href={image.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-full p-2.5 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Open original image in a new tab"
          >
            <ExternalLink className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2.5 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* image */}
      <div className="relative flex items-center justify-center flex-1 px-4 pb-6 sm:px-20">
        <AnimatePresence mode="wait">
          <motion.img
            key={image.id}
            src={image.url}
            alt={`Project photo ${index + 1}`}
            className="max-h-[80vh] max-w-full rounded-[2px] object-contain shadow-2xl"
            initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          />
        </AnimatePresence>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prev()
              }}
              className="absolute p-3 transition-colors -translate-y-1/2 rounded-full left-2 top-1/2 text-white/70 hover:bg-white/10 hover:text-white sm:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-7 w-7" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                next()
              }}
              className="absolute p-3 transition-colors -translate-y-1/2 rounded-full right-2 top-1/2 text-white/70 hover:bg-white/10 hover:text-white sm:right-6"
              aria-label="Next photo"
            >
              <ChevronRight className="h-7 w-7" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Page section                                                        */
/* ------------------------------------------------------------------ */
export function ProjectImagesWall() {
  const [images, setImages] = useState<ProjectGalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT)
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    getProjectGalleryImages()
      .then((projectImages) => {
        if (active) setImages(projectImages)
      })
      .catch((error: unknown) => {
        console.error("Error fetching project images:", error)
        if (active) setHasError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const closeViewer = useCallback(() => setOpenIndex(null), [])
  const visibleImages = images.slice(0, visibleCount)
  const remaining = images.length - visibleImages.length

  return (
    <section className="min-h-screen bg-[#f5f2eb] px-4 pb-24 pt-8 sm:px-8 lg:px-12" aria-label="Project image gallery">
      {/* heading */}
      <header className="mx-auto mb-14 max-w-[1700px] text-center">
        <h1 className="font-playfair text-4xl font-medium tracking-tight text-[#2b2218] sm:text-5xl lg:text-6xl">
          Our Projects
        </h1>
        <div className="mx-auto mt-6 h-px w-16 bg-[#a8884f]" />
        {!loading && !hasError && images.length > 0 && (
          <p className="mt-5 text-sm text-[#594a32]">{images.length} photographs from completed work</p>
        )}
      </header>

      {loading ? (
        <div
          aria-label="Loading project images"
          className="mx-auto max-w-[1700px] columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4"
        >
          {skeletonHeights.map((height, index) => (
            <div key={index} className={`mb-5 break-inside-avoid animate-pulse rounded-[3px] bg-[#e6dfd1] ${height}`} />
          ))}
        </div>
      ) : hasError ? (
        <p role="alert" className="pt-16 text-center text-sm text-[#594a32]">
          Project images could not be loaded. Please try again later.
        </p>
      ) : images.length === 0 ? (
        <p className="pt-16 text-center font-playfair text-lg text-[#594a32]">No project images available.</p>
      ) : (
        <>
          <div className="mx-auto max-w-[1700px] columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
            {visibleImages.map((image, index) => (
              <GalleryTile key={image.id} image={image} index={index} onOpen={() => setOpenIndex(index)} />
            ))}
          </div>

          {remaining > 0 && (
            <div className="flex justify-center mt-12">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + LOAD_STEP)}
                className="rounded-full border border-[#a8884f] px-8 py-3 font-playfair text-sm tracking-wide text-[#2b2218] transition-colors duration-300 hover:bg-[#2b2218] hover:text-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a8884f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f2eb]"
              >
                Show more ({remaining} remaining)
              </button>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {openIndex !== null && (
          <Lightbox images={visibleImages} index={openIndex} onClose={closeViewer} onChange={setOpenIndex} />
        )}
      </AnimatePresence>
    </section>
  )
}