"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import { getTestimonials, type Testimonial } from "@/lib/firebase"

const MAX_ITEMS = 15
const AUTOPLAY_MS = 8000

function getInitials(name?: string) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "C"
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
}

/* ------------------------------------------------------------------ */
/* Long feedback: clamp to 6 lines, "Read more" only when needed         */
/* ------------------------------------------------------------------ */
function QuoteText({
  text,
  expanded,
  onToggle,
}: {
  text: string
  expanded: boolean
  onToggle: () => void
}) {
  const ref = useRef<HTMLQuoteElement>(null)
  const [overflowing, setOverflowing] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      if (!expanded) setOverflowing(el.scrollHeight > el.clientHeight + 1)
    }
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [text, expanded])

  return (
    <>
      <blockquote
        ref={ref}
        className={`whitespace-pre-line break-words font-playfair text-xl leading-snug text-[#f3ead9] md:text-2xl lg:text-[1.75rem] lg:leading-[1.4] ${
          expanded ? "" : "line-clamp-6"
        }`}
      >
        {text}
      </blockquote>
      {(overflowing || expanded) && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="mt-4 text-sm font-medium text-[#c9a96a] underline underline-offset-4 transition-colors hover:text-[#e2c88f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#17110a]"
        >
          {expanded ? "Show less" : "Read full review"}
        </button>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Avatar with initials fallback                                       */
/* ------------------------------------------------------------------ */
function Avatar({ name, image }: { name?: string; image?: string }) {
  const [failed, setFailed] = useState(false)

  if (image && !failed) {
    return (
      <img
        src={image}
        alt=""
        onError={() => setFailed(true)}
        className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-[#c9a96a]/60"
      />
    )
  }
  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#2a2013] font-playfair text-lg text-[#c9a96a] ring-1 ring-[#c9a96a]/60"
    >
      {getInitials(name)}
    </div>
  )
}

const slideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40 }),
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
export function TestimonialsCarousel() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const data = await getTestimonials()
        setTestimonials(data.slice(0, MAX_ITEMS))
      } catch (error) {
        console.error("Error fetching testimonials:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchTestimonials()
  }, [])

  const total = testimonials.length

  const paginate = useCallback(
    (step: number) => {
      if (total === 0) return
      setDirection(step > 0 ? 1 : -1)
      setIndex((i) => (i + step + total) % total)
    },
    [total],
  )

  // every new slide starts collapsed
  useEffect(() => {
    setExpanded(false)
  }, [index])

  const autoplay = !reduceMotion && total > 1
  const paused = hovered || focused || expanded

  if (loading) {
    return (
      <section className="bg-[#17110a] py-24 lg:py-32" aria-label="Loading testimonials">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[5fr_7fr] lg:gap-20 lg:px-8">
          <div className="space-y-4">
            <div className="w-3/4 h-10 rounded animate-pulse bg-white/10" />
            <div className="w-2/3 h-4 rounded animate-pulse bg-white/10" />
          </div>
          <div className="space-y-4">
            <div className="w-full h-5 rounded animate-pulse bg-white/10" />
            <div className="w-11/12 h-5 rounded animate-pulse bg-white/10" />
            <div className="w-4/5 h-5 rounded animate-pulse bg-white/10" />
            <div className="w-48 mt-8 rounded h-14 animate-pulse bg-white/10" />
          </div>
        </div>
      </section>
    )
  }

  if (total === 0) return null

  const current = testimonials[index]
  const rating = Math.max(0, Math.min(5, Math.round(Number(current.rating) || 0)))

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      className="bg-[#17110a] py-24 text-[#f3ead9] lg:py-32"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") paginate(-1)
        if (e.key === "ArrowRight") paginate(1)
      }}
    >
      <style>{`
        @keyframes tc-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        .tc-progress { animation-name: tc-progress; animation-timing-function: linear; animation-fill-mode: forwards; transform-origin: left; }
      `}</style>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[5fr_7fr] lg:gap-20 lg:px-8">
        {/* Left: heading + controls */}
        <div className="flex flex-col justify-between gap-10">
          <div>
            <h2 className="text-4xl font-medium tracking-tight font-playfair md:text-5xl">What our clients say</h2>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-[#b9ab92]">
              Honest feedback from the clients we have completed projects for.
            </p>
          </div>

          {total > 1 && (
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => paginate(-1)}
                  aria-label="Previous testimonial"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-[#f3ead9] transition-colors hover:border-[#c9a96a] hover:text-[#c9a96a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96a]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => paginate(1)}
                  aria-label="Next testimonial"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-[#f3ead9] transition-colors hover:border-[#c9a96a] hover:text-[#c9a96a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96a]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <span className="font-playfair text-sm tracking-widest text-[#b9ab92]" aria-live="off">
                {String(index + 1).padStart(2, "0")} <span className="text-white/30">/ {String(total).padStart(2, "0")}</span>
              </span>
            </div>
          )}
        </div>

        {/* Right: testimonial */}
        <div className="min-w-0">
          <div className="min-h-[340px] sm:min-h-[320px]">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
                drag={total > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) paginate(1)
                  else if (info.offset.x > 60) paginate(-1)
                }}
                className="touch-pan-y"
                aria-live={paused ? "polite" : "off"}
              >
                <span aria-hidden="true" className="block select-none font-playfair text-7xl leading-[0.6] text-[#c9a96a]/70">
                  “
                </span>

                <div className="mt-6">
                  <QuoteText
                    text={current.feedback}
                    expanded={expanded}
                    onToggle={() => setExpanded((v) => !v)}
                  />
                </div>

                <div className="flex items-center gap-4 mt-8">
                  <Avatar name={current.name} image={current.image} />
                  <div className="min-w-0">
                    <div className="text-lg font-medium truncate">{current.name || "Client"}</div>
                    <div className="flex flex-wrap items-center mt-1 gap-x-3 gap-y-1">
                      {rating > 0 && (
                        <div className="flex" role="img" aria-label={`Rated ${rating} out of 5`}>
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${i < rating ? "fill-[#c9a96a] text-[#c9a96a]" : "text-white/20"}`}
                            />
                          ))}
                        </div>
                      )}
                      {current.linkedProject && <span className="text-sm text-[#c9a96a]">Verified client</span>}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* autoplay progress */}
          {autoplay && (
            <div className="h-px mt-8 overflow-hidden bg-white/15" aria-hidden="true">
              <span
                key={index}
                className="tc-progress block h-full bg-[#c9a96a]"
                style={{
                  animationDuration: `${AUTOPLAY_MS}ms`,
                  animationPlayState: paused ? "paused" : "running",
                }}
                onAnimationEnd={() => paginate(1)}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}