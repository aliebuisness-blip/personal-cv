import { animate } from 'framer-motion/dom/mini'

export function revealRoute(main) {
  if (!main || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return
  const controls = animate(main, {opacity:[.96,1]}, {duration:.16})
  return () => controls.stop()
}

export function followPointer(event) {
  if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
  const link = event.currentTarget
  const bounds = link.getBoundingClientRect()
  const x = (event.clientX - bounds.left) / bounds.width
  const y = (event.clientY - bounds.top) / bounds.height
  link.style.setProperty('--spot-x', x * 100 + '%')
  link.style.setProperty('--spot-y', y * 100 + '%')
  link.style.setProperty('--pull-x', (x - .5) * 6 + 'px')
  link.style.setProperty('--pull-y', (y - .5) * 6 + 'px')
  if (link.classList.contains('social-tile')) {
    link.style.setProperty('--tilt-x', (.5 - y) * 8 + 'deg')
    link.style.setProperty('--tilt-y', (x - .5) * 8 + 'deg')
  }
}
