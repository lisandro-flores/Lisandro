import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4179/Lisandro/',
    supportFile: false,
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
  },
})
