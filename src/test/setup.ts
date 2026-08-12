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
