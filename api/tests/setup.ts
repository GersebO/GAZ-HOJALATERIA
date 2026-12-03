// tests/setup.ts
import { vi } from "vitest";

// Mock del módulo de base de datos para tests unitarios
// Los tests unitarios nunca deben conectarse a una BD real
vi.mock("../src/utils/database", () => ({
  dbQuery: vi.fn(),        // usado por todos los models
  testConnection: vi.fn(),
  default: {
    query: vi.fn(),
    connect: vi.fn(),
    end: vi.fn(),
  },
}));
