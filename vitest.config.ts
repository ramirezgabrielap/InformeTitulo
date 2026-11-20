import { defineConfig } from 'vitest/config'

// Pruebas de la lógica de negocio (Reglas de desarrollo §7).
// Cada prueba usa SQLite en memoria y datos simulados.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['server/services/**/*.ts'],
      // Meta de la Rúbrica C5: al menos 60 % de cobertura en server/services/.
      thresholds: { lines: 60 }
    }
  }
})
