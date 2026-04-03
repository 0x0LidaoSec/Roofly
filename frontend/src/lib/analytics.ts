import posthog from 'posthog-js'

export function initPosthog(): void {
  if (typeof window === 'undefined') return
  const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined
  if (!key) return
  posthog.init(key, {
    api_host: 'https://app.posthog.com',
    capture_pageview: true,
    capture_pageleave: true,
  })
}

// Events PostHog clés à tracker
export function trackEvent(event: string, properties?: Record<string, unknown>): void {
  try {
    posthog.capture(event, properties)
  } catch (_e) {
    // Silencieux
  }
}
