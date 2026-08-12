import '@testing-library/jest-dom/vitest'

Object.defineProperty(window, 'speechSynthesis', {
  configurable: true,
  value: {
    cancel: () => undefined,
    speak: () => undefined,
    getVoices: () => [],
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  },
})

Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
  configurable: true,
  value: () => Promise.resolve(),
})
Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
  configurable: true,
  value: () => undefined,
})
