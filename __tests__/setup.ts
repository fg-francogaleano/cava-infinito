import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock Supabase
vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({
    auth: {
      signUp: vi.fn(),
      admin: {
        deleteUser: vi.fn(),
      },
    },
  })),
}));

// Mock Prisma
vi.mock("@/server/db", () => ({
  db: {
    customerProfile: {
      create: vi.fn(),
    },
  },
}));
