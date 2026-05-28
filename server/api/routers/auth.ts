import { createTRPCRouter, rateLimitedProcedure } from "../trpc";
import { registerSchema } from "../validations/auth";
import * as authService from "../../services/auth.service";
import { TRPCError } from "@trpc/server";

export const authRouter = createTRPCRouter({
  register: rateLimitedProcedure
    .input(registerSchema)
    .mutation(async ({ input }) => {
      try {
        const result = await authService.register(input);
        return result;
      } catch (error) {
        if (error instanceof Error) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message,
          });
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "An unexpected error occurred during registration",
        });
      }
    }),
});
