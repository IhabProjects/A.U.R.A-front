"use client"

import type React from "react"
import { useEffect, useRef } from "react"
import { motion } from "framer-motion"
import type { Entry, LinkTemperature } from "@/lib/types"
import {
  calculateEntryOpacity,
  calculateNodeSize,
  calculateLinkStrength,
  calculateGravityModifier,
  getSessionEchoStrength,
} from "@/lib/time-decay"
import { requestAnimationFrameSafe, cancelAnimationFrameSafe } from "@/lib/env-utils"

interface GraphViewProps {
  entries: Entry[]
  onSelectEntry: (entry: Entry) => void
  selectedEntryId?: string | null
}

interface Node {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  entry: Entry
}

interface Link {
  source: string
  target: string
}

export function GraphView({ entries, onSelectEntry, selectedEntryId }: GraphViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodesRef = useRef<Node[]>([])
  const linksRef = useRef<Link[]>([])
  const linkTemperaturesRef = useRef<Map<string, LinkTemperature>>(new Map())
  const hoveredNodeRef = useRef<string | null>(null)
  const selectedEntryIdRef = useRef<string | null>(null)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    selectedEntryIdRef.current = selectedEntryId ?? null
  }, [selectedEntryId])

  useEffect(() => {
    if (typeof window === "undefined") return

    const canvas = canvasRef.current
    if (!canvas) return

    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = Math.min(canvas.width, canvas.height) * 0.3

    const newNodes: Node[] = entries.map((entry, i) => {
      const angle = (i / entries.length) * Math.PI * 2
      return {
        id: entry.id,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        entry,
      }
    })

    const newLinks: Link[] = []
    const newTemperatures = new Map<string, LinkTemperature>()

    entries.forEach((entry) => {
      entry.links.forEach((linkedId) => {
        if (entries.find((e) => e.id === linkedId)) {
          newLinks.push({ source: entry.id, target: linkedId })

          const key = `${entry.id}-${linkedId}`
          const existing = linkTemperaturesRef.current.get(key)
          newTemperatures.set(
            key,
            existing || {
              source: entry.id,
              target: linkedId,
              temperature: 0.5,
              lastReferenced: Date.now(),
            },
          )
        }
      })
    })

    nodesRef.current = newNodes
    linksRef.current = newLinks
    linkTemperaturesRef.current = newTemperatures
  }, [entries])

  useEffect(() => {
    if (typeof window === "undefined") return
    if (nodesRef.current.length === 0) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const simulate = () => {
      const nodes = nodesRef.current
      const links = linksRef.current
      const currentHovered = hoveredNodeRef.current
      const currentSelected = selectedEntryIdRef.current
      const now = Date.now()

      nodes.forEach((node, i) => {
        const isAnchor = node.entry.metadata?.anchor
        const isDrift = node.entry.metadata?.drift
        const gravityMod = calculateGravityModifier(node.entry, now)
        const sessionEcho = getSessionEchoStrength(node.entry.metadata?.createdAt || node.entry.timestamp, now)

        // Repulsion between nodes
        nodes.forEach((other, j) => {
          if (i === j) return
          const dx = node.x - other.x
          const dy = node.y - other.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          const force = 2500 / (dist * dist)
          node.vx += (dx / dist) * force
          node.vy += (dy / dist) * force
        })

        // Attraction along links with temperature-based strength
        links.forEach((link) => {
          const key = `${link.source}-${link.target}`
          const temp = linkTemperaturesRef.current.get(key)
          const linkStrength = temp ? calculateLinkStrength(temp, now) : 0.5

          if (link.source === node.id) {
            const target = nodes.find((n) => n.id === link.target)
            if (target) {
              const dx = target.x - node.x
              const dy = target.y - node.y
              const dist = Math.sqrt(dx * dx + dy * dy) || 1
              const force = dist * 0.002 * linkStrength
              node.vx += (dx / dist) * force
              node.vy += (dy / dist) * force
            }
          }
          if (link.target === node.id) {
            const source = nodes.find((n) => n.id === link.source)
            if (source) {
              const dx = source.x - node.x
              const dy = source.y - node.y
              const dist = Math.sqrt(dx * dx + dy * dy) || 1
              const force = dist * 0.002 * linkStrength
              node.vx += (dx / dist) * force
              node.vy += (dy / dist) * force
            }
          }
        })

        // Center gravity varies by metadata and time
        const dx = canvas.width / 2 - node.x
        const dy = canvas.height / 2 - node.y
        const baseForce = isAnchor ? 0.0008 : isDrift ? 0.0001 : 0.0002
        const centerForce = baseForce * gravityMod + sessionEcho * 0.0003
        node.vx += dx * centerForce
        node.vy += dy * centerForce

        // Friction varies by metadata
        const friction = isDrift ? 0.75 : 0.85
        node.vx *= friction
        node.vy *= friction
        node.x += node.vx
        node.y += node.vy

        // Boundary constraints
        const margin = 50
        node.x = Math.max(margin, Math.min(canvas.width - margin, node.x))
        node.y = Math.max(margin, Math.min(canvas.height - margin, node.y))
      })

      // Render
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const focusedNodes = new Set<string>()
      if (currentSelected) {
        focusedNodes.add(currentSelected)
        links.forEach((link) => {
          if (link.source === currentSelected) focusedNodes.add(link.target)
          if (link.target === currentSelected) focusedNodes.add(link.source)
        })
      }

      const hasFocus = focusedNodes.size > 0

      // Draw links with temperature-based opacity
      links.forEach((link) => {
        const source = nodes.find((n) => n.id === link.source)
        const target = nodes.find((n) => n.id === link.target)
        if (source && target) {
          const key = `${link.source}-${link.target}`
          const temp = linkTemperaturesRef.current.get(key)
          const linkStrength = temp ? calculateLinkStrength(temp, now) : 0.5

          const isRelevant = !hasFocus || (focusedNodes.has(link.source) && focusedNodes.has(link.target))

          ctx.beginPath()
          ctx.moveTo(source.x, source.y)
          ctx.lineTo(target.x, target.y)

          // Warm links are brighter
          const warmth = Math.floor(42 + linkStrength * 50)
          ctx.strokeStyle = isRelevant
            ? `#${warmth.toString(16)}${warmth.toString(16)}${warmth.toString(16)}`
            : "#1a1a1a"
          ctx.lineWidth = isRelevant ? linkStrength * 1.5 : 0.5
          ctx.globalAlpha = isRelevant ? linkStrength : 0.3
          ctx.stroke()
          ctx.globalAlpha = 1
        }
      })

      // Draw nodes with time-aware opacity
      nodes.forEach((node) => {
        const isHovered = currentHovered === node.id
        const isSelected = currentSelected === node.id
        const isRelevant = !hasFocus || focusedNodes.has(node.id)
        const isAnchor = node.entry.metadata?.anchor
        const isDrift = node.entry.metadata?.drift

        const timeOpacity = calculateEntryOpacity(node.entry, now)
        const focusOpacity = isRelevant ? 1 : 0.2
        const finalOpacity = timeOpacity * focusOpacity

        ctx.globalAlpha = finalOpacity
        ctx.beginPath()

        const nodeSize = calculateNodeSize(node.entry, now, isHovered, isSelected)

        ctx.arc(node.x, node.y, nodeSize, 0, Math.PI * 2)

        if (isAnchor) {
          ctx.fillStyle = "#606060"
        } else if (isDrift) {
          ctx.fillStyle = "#303030"
        } else {
          // Faded nodes are darker
          const brightness = Math.floor(64 * timeOpacity)
          ctx.fillStyle = isSelected
            ? "#4ade80"
            : isHovered
              ? "#606060"
              : `#${brightness.toString(16).padStart(2, "0")}${brightness.toString(16).padStart(2, "0")}${brightness.toString(16).padStart(2, "0")}`
        }

        ctx.fill()

        if (isSelected) {
          ctx.strokeStyle = "#4ade80"
          ctx.lineWidth = 2
          ctx.stroke()
        }

        if (isHovered || isSelected) {
          ctx.globalAlpha = 1
          ctx.fillStyle = "#e0e0e0"
          ctx.font = "11px JetBrains Mono, monospace"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          const label = node.entry.title.slice(0, 24)
          ctx.fillText(label, node.x, node.y - 16)
        }

        ctx.globalAlpha = 1
      })

      const handle = requestAnimationFrameSafe(simulate)
      if (handle !== null) {
        animationRef.current = handle
      }
    }

    simulate()

    return () => {
      cancelAnimationFrameSafe(animationRef.current)
      animationRef.current = null
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") return

    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      const parent = canvas.parentElement
      if (parent) {
        canvas.width = parent.clientWidth
        canvas.height = parent.clientHeight
      }
    }

    resize()
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    let found: string | null = null
    for (const node of nodesRef.current) {
      const dist = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2)
      if (dist < 12) {
        found = node.id
        break
      }
    }

    hoveredNodeRef.current = found
    canvas.style.cursor = found ? "pointer" : "default"
  }

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    for (const node of nodesRef.current) {
      const dist = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2)
      if (dist < 12) {
        onSelectEntry(node.entry)
        return
      }
    }
  }

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-[#505050] text-xs font-mono">empty</div>
        </div>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative h-full bg-[#0a0a0a]">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        onMouseLeave={() => {
          hoveredNodeRef.current = null
        }}
      />
    </motion.div>
  )
}
