import { db } from "../db";
import { supabase } from "../supabase";
import { TRPCError } from "@trpc/server";

export interface RegisterInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export async function register(input: RegisterInput) {
  // 1. Sign up with Supabase
  const { data, error: signUpError } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
      },
    },
  });

  if (signUpError) {
    throw new Error(signUpError.message);
  }

  if (!data.user) {
    throw new Error("Failed to create user");
  }

  // 2. Create CustomerProfile in PostgreSQL via Prisma
  try {
    const profile = await db.customerProfile.create({
      data: {
        id: data.user.id,
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
      },
    });
    return { user: data.user, profile };
  } catch (dbError: any) {
    // Attempt cleanup: If DB profile creation fails, delete the Supabase user to maintain consistency
    try {
      await supabase.auth.admin.deleteUser(data.user.id);
    } catch (cleanupError) {
      console.error("CRITICAL: Failed to cleanup Supabase user after DB failure:", cleanupError);
      // User is now "orphaned" in Supabase. In production, this should trigger an alert.
    }

    // Specific error mapping
    if (dbError.code === "P2002") {
      throw new Error("A profile with this email or ID already exists.");
    }

    console.error("Failed to create customer profile:", dbError);
    throw new Error("Account creation failed during profile setup. Please try again.");
  }
}
