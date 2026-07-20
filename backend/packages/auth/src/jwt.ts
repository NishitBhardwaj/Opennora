import jwt from "jsonwebtoken";
import type { JwtUser } from "@openora/common";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET ?? "dev-access-secret";
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? "dev-refresh-secret";

const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES ?? "15m";
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES ?? "7d";

export function signAccessToken(user: JwtUser): string {
  return jwt.sign(user, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES as jwt.SignOptions["expiresIn"],
  });
}

export function signRefreshToken(user: JwtUser): string {
  return jwt.sign(user, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES as jwt.SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string): JwtUser {
  return jwt.verify(token, ACCESS_SECRET) as JwtUser;
}

export function verifyRefreshToken(token: string): JwtUser {
  return jwt.verify(token, REFRESH_SECRET) as JwtUser;
}
