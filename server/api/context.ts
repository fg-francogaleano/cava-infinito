import { db } from "../db";
import { supabase } from "../supabase";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  return {
    db,
    supabase,
    ...opts,
  };
};

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;
