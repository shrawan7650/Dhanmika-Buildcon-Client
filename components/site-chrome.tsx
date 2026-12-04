"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  if (pathname === "/projects") return null

  return children
}
