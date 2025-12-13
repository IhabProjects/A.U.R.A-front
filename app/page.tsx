"use client"

import { LandingPage } from "@/components/landing-page"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()

  const handleEnter = () => {
    router.push("/app")
  }

  const handleViewDocs = () => {
    router.push("/docs")
  }

  return <LandingPage onEnter={handleEnter} onViewDocs={handleViewDocs} isTransitioning={false} />
}
