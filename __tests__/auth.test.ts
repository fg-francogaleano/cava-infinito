import { describe, it, expect, vi, beforeEach } from "vitest";
import { register } from "@/server/services/auth.service";
import { supabase } from "@/server/supabase";
import { db } from "@/server/db";

describe("Auth Service: Register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should successfully register a user and create a profile", async () => {
    const mockUser = { id: "user-123", email: "test@example.com" };
    const mockProfile = { id: "user-123", email: "test@example.com" };

    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: { user: mockUser as any, session: null },
      error: null,
    });

    vi.mocked(db.customerProfile.create).mockResolvedValueOnce(mockProfile as any);

    const result = await register({
      email: "test@example.com",
      password: "password123",
      firstName: "Test",
      lastName: "User",
    });

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "password123",
      options: {
        data: {
          firstName: "Test",
          lastName: "User",
        },
      },
    });

    expect(db.customerProfile.create).toHaveBeenCalledWith({
      data: {
        id: "user-123",
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        phone: undefined,
      },
    });

    expect(result).toEqual({ user: mockUser, profile: mockProfile });
  });

  it("should throw an error if Supabase signUp fails", async () => {
    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { message: "Email already in use" } as any,
    });

    await expect(
      register({
        email: "test@example.com",
        password: "Password123!",
      })
    ).rejects.toThrow("Email already in use");

    expect(db.customerProfile.create).not.toHaveBeenCalled();
  });

  it("should cleanup Supabase user if profile creation fails", async () => {
    const mockUser = { id: "user-123", email: "test@example.com" };

    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: { user: mockUser as any, session: null },
      error: null,
    });

    vi.mocked(db.customerProfile.create).mockRejectedValueOnce(new Error("DB Error"));

    await expect(
      register({
        email: "test@example.com",
        password: "Password123!",
      })
    ).rejects.toThrow("Account creation failed during profile setup. Please try again.");

    expect(supabase.auth.admin.deleteUser).toHaveBeenCalledWith("user-123");
  });

  it("should log critical error if cleanup fails", async () => {
    const mockUser = { id: "user-123", email: "test@example.com" };
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: { user: mockUser as any, session: null },
      error: null,
    });

    vi.mocked(db.customerProfile.create).mockRejectedValueOnce(new Error("DB Error"));
    vi.mocked(supabase.auth.admin.deleteUser).mockRejectedValueOnce(new Error("Cleanup Failed"));

    await expect(
      register({
        email: "test@example.com",
        password: "Password123!",
      })
    ).rejects.toThrow("Account creation failed during profile setup. Please try again.");

    expect(consoleSpy).toHaveBeenCalledWith(
      "CRITICAL: Failed to cleanup Supabase user after DB failure:",
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });
});
