import type { Metadata } from "next"
import { ProjectImagesWall } from "@/components/sections/project-images-wall"

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore project images by Dhanmika Buildcon.",
  openGraph: {
    title: "Projects | Dhanmika Buildcon",
    description: "Explore project images by Dhanmika Buildcon.",
    url: "https://dhanmikabuildcon.com/projects",
  },
}

export default function ProjectsPage() {
  return <ProjectImagesWall />
}
