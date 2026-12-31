import "server-only";
import mongoose from "mongoose";

// Serverless functions and dev reloads re-run this module, so the connection is
// kept on globalThis and reused.
const globalForMongo = globalThis as unknown as {
  cbkMongo?: Promise<typeof mongoose>;
};

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  globalForMongo.cbkMongo ??= mongoose.connect(uri, {
    bufferCommands: false,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 20000,
  });

  try {
    return await globalForMongo.cbkMongo;
  } catch (error) {
    // Forget the failed attempt so the visitor's retry can connect.
    globalForMongo.cbkMongo = undefined;
    throw error;
  }
}

/** Logs what went wrong without the message, which can hold hosts or visitor data. */
export function logServerError(where: string, error: unknown) {
  const { name, code } = (error ?? {}) as { name?: string; code?: unknown };
  const missingEnv =
    error instanceof Error && /^[A-Z_]+ is not set$/.test(error.message) ? error.message : "";
  console.error(`[${where}]`, name ?? "UnknownError", code ?? "", missingEnv);
}
