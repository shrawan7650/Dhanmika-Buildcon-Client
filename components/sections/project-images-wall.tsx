"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { getProjectGalleryImages, type ProjectGalleryImage } from "@/lib/firebase"

const imageAspectRatios = ["aspect-[4/5]", "aspect-[3/4]", "aspect-[5/4]", "aspect-[2/3]"]

export function ProjectImagesWall() {
  const [images, setImages] = useState<ProjectGalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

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

  return (
    <section className="min-h-screen bg-[#f5f2eb] px-4 pb-20 pt-24 sm:px-8 lg:px-12" aria-label="Project image gallery">
      <h1 className="sr-only">Projects</h1>

      {loading ? (
        <div
          aria-label="Loading project images"
          className="mx-auto columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4"
        >
          {imageAspectRatios.concat(imageAspectRatios, imageAspectRatios).map((aspectRatio, index) => (
            <div
              key={index}
              className={`mb-5 break-inside-avoid animate-pulse rounded-sm bg-[#e6dfd1] ${aspectRatio}`}
            />
          ))}
        </div>
      ) : hasError ? (
        <p role="alert" className="pt-24 text-center text-sm text-[#594a32]">
          Project images could not be loaded. Please try again later.
        </p>
      ) : images.length === 0 ? (
        <p className="pt-24 text-center font-playfair text-lg text-[#594a32]">No project images available.</p>
      ) : (
        <div className="mx-auto max-w-[1700px] columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
          {images.map((image, index) => (
            <motion.a
              key={image.id}
              href={image.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${image.fileName}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.55, delay: (index % 8) * 0.035, ease: "easeOut" }}
              whileHover={{ y: -7, scale: 1.015, rotateX: 1.5, rotateY: -1 }}
              className="group mb-5 block break-inside-avoid [perspective:1200px]"
            >
              <div className="relative overflow-hidden rounded-sm border border-[#c6ad7d]/50 bg-white p-2 shadow-[0_12px_35px_rgba(54,42,23,0.12)] transition-shadow duration-500 group-hover:shadow-[0_24px_50px_rgba(54,42,23,0.24)]">
                <div className="overflow-hidden bg-[#eee9df]">
                  <img
                    src={image.url}
                    alt={image.fileName}
                    loading={index < 4 ? "eager" : "lazy"}
                    className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] ${imageAspectRatios[index % imageAspectRatios.length]}`}
                  />
                </div>
                <div className="pointer-events-none absolute inset-2 border border-white/0 transition-colors duration-500 group-hover:border-white/70" />
              </div>
            </motion.a>
          ))}
        </div>
      )}
    </section>
  )
}
