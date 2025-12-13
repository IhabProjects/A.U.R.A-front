import type { Entry, LinkTemperature } from "./types"

// Time constants (in milliseconds)
const ONE_DAY = 24 * 60 * 60 * 1000
const ONE_WEEK = 7 * ONE_DAY
const ONE_MONTH = 30 * ONE_DAY

/**
 * Calculate opacity for an entry based on age and interaction
 * Returns value between 0.2 and 1.0
 */
export function calculateEntryOpacity(entry: Entry, now: number): number {
  const createdAt = entry.metadata?.createdAt || entry.timestamp
  const lastVisited = entry.metadata?.lastVisited || createdAt
  const visitCount = entry.metadata?.visitCount || 0

  // Age-based decay: older entries fade
  const age = now - createdAt
  const ageFactor = Math.max(0.2, 1 - age / (ONE_MONTH * 3))

  // Recency boost: recently visited entries stay bright
  const timeSinceVisit = now - lastVisited
  const recencyFactor = timeSinceVisit < ONE_WEEK ? 1 : Math.max(0.3, 1 - timeSinceVisit / ONE_MONTH)

  // Visit frequency boost: frequently accessed entries resist decay
  const visitFactor = Math.min(1, 0.5 + visitCount * 0.1)

  // Combined: recency and frequency can overcome age
  return Math.max(0.2, Math.min(1, ageFactor * 0.3 + recencyFactor * 0.4 + visitFactor * 0.3))
}

/**
 * Calculate node size based on time and metadata
 */
export function calculateNodeSize(entry: Entry, now: number, isHovered: boolean, isSelected: boolean): number {
  const opacity = calculateEntryOpacity(entry, now)
  const isAnchor = entry.metadata?.anchor
  const isDrift = entry.metadata?.drift

  if (isAnchor) return 8
  if (isDrift) return 4
  if (isHovered || isSelected) return 7

  // Size correlates with opacity: faded entries are smaller
  return 3 + opacity * 2
}

/**
 * Calculate link strength based on reference patterns
 */
export function calculateLinkStrength(temp: LinkTemperature, now: number): number {
  const timeSinceReference = now - temp.lastReferenced
  const decayRate = 0.5 // Higher = faster cooling

  // Exponential decay
  const timeDecay = Math.exp((-decayRate * timeSinceReference) / ONE_WEEK)

  return Math.max(0.1, Math.min(1, temp.temperature * timeDecay))
}

/**
 * Update link temperature when a reference is made
 */
export function heatLink(temp: LinkTemperature, now: number): LinkTemperature {
  return {
    ...temp,
    temperature: Math.min(1, temp.temperature + 0.15),
    lastReferenced: now,
  }
}

/**
 * Calculate gravitational influence based on entry properties
 */
export function calculateGravityModifier(entry: Entry, now: number): number {
  const opacity = calculateEntryOpacity(entry, now)
  const isAnchor = entry.metadata?.anchor
  const isDrift = entry.metadata?.drift

  if (isAnchor) return 1.5
  if (isDrift) return 0.3

  // Faded entries exert less gravity
  return 0.5 + opacity * 0.5
}

/**
 * Calculate session echo influence
 * Recent entries subtly bias layout, then fade
 */
export function getSessionEchoStrength(createdAt: number, now: number): number {
  const age = now - createdAt

  if (age > ONE_DAY) return 0

  // Strong for first hour, then rapid decay
  if (age < 60 * 60 * 1000) return 0.3
  return 0.3 * Math.exp((-age * 2) / ONE_DAY)
}
