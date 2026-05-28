import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { type Context } from "./context";

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

// In-memory store for rate limiting (Note: This will reset on server restart and doesn't work across multiple instances)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 5; // 5 requests per window

const rateLimitMiddleware = t.middleware(async ({ ctx, next }) => {
  // In a real app, use ctx.ip or a header to identify the user
  const ip = "client-ip"; // Placeholder - in Next.js use headers() or similar in context
  const now = Date.now();
  const record = rateLimitMap.get(ip) ?? { count: 0, lastReset: now };

  if (now - record.lastReset > RATE_LIMIT_WINDOW) {
    record.count = 0;
    record.lastReset = now;
  }

  if (record.count >= MAX_REQUESTS) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many requests. Please try again later.",
    });
  }

  record.count++;
  rateLimitMap.set(ip, record);

  return next();
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const rateLimitedProcedure = t.procedure.use(rateLimitMiddleware);

// TODO: Add protectedProcedure once session handling is implemented
