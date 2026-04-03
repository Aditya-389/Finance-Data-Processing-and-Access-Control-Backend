import "dotenv/config";

type NodeEnv = "development" | "test" | "production";

const DEFAULT_PORT = 4000;

const parsePort = (value: string | undefined): number => {
  if (!value) {
    return DEFAULT_PORT;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("Invalid PORT value. PORT must be a positive integer.");
  }

  return parsed;
};

const parseNodeEnv = (value: string | undefined): NodeEnv => {
  if (value === "production" || value === "test" || value === "development") {
    return value;
  }

  return "development";
};

const nodeEnv = parseNodeEnv(process.env.NODE_ENV);

export const config = {
  port: parsePort(process.env.PORT),
  nodeEnv,
  databaseUrl: process.env.DATABASE_URL ?? "",
  directUrl: process.env.DIRECT_URL ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "dev_jwt_secret_change_me",
  authCookieName: process.env.AUTH_COOKIE_NAME ?? "access_token",
  isProduction: nodeEnv === "production",
} as const;