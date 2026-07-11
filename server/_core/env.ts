export const ENV = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "dev-insecure-secret-change-me",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:3000",
  serverOrigin: process.env.SERVER_ORIGIN ?? "http://localhost:3000",
  forgeApiUrl: process.env.FORGE_API_URL,
  forgeApiKey: process.env.FORGE_API_KEY,
  isProduction: process.env.NODE_ENV === "production",
};