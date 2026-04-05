import { useEffect, useRef } from 'react'

/**
 * Observe `.reveal` elements within a container and add `.revealed` class
 * when they enter the viewport. Uses IntersectionObserver for performance.
 */
export function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      el.querySelectorAll('.reveal').forEach((node) => node.classList.add('revealed'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold, rootMargin: '0px 0px -40px 0px' },
    )

    el.querySelectorAll('.reveal').forEach((node) => observer.observe(node))

    return () => observer.disconnect()
  }, [threshold])

  return ref
}
