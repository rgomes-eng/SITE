import type { NextRequest } from 'next/server'

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Escape user-supplied strings before interpolating into HTML emails. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] || char)
}

/** Validate email format and reasonable length. */
export function isValidEmail(email: string): boolean {
  if (typeof email !== 'string') return false
  const trimmed = email.trim()
  if (trimmed.length === 0 || trimmed.length > 254) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
}

/** Extract client IP from proxy headers. */
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

type RateEntry = {
  count: number
  resetAt: number
}

const rateStore = new Map<string, RateEntry>()

/**
 * Simple in-memory sliding-window rate limiter per IP + route key.
 * Returns true if request is allowed, false if rate limit exceeded.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): boolean {
  const now = Date.now()

  if (rateStore.size > 500) {
    for (const [entryKey, entry] of rateStore.entries()) {
      if (entry.resetAt <= now) {
        rateStore.delete(entryKey)
      }
    }
  }

  const existing = rateStore.get(key)
  if (!existing || existing.resetAt <= now) {
    rateStore.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }

  if (existing.count >= maxRequests) {
    return false
  }

  existing.count += 1
  return true
}
