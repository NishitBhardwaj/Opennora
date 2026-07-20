import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import { randomBytes } from "crypto";
import { prisma } from "@openora/database";
import {
  comparePassword,
  hashPassword,
  hashToken,
  signAccessToken,
  signRefreshToken,
} from "@openora/auth";
import type { JwtUser } from "@openora/common";
import type { RegisterDto, LoginDto } from "./dto/auth.dto";
import { slugify } from "@openora/common";

const REFRESH_EXPIRES_DAYS = Number(process.env.JWT_REFRESH_EXPIRES_DAYS ?? 7);

@Injectable()
export class AuthService {
  async register(dto: RegisterDto) {
    const existing = await prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new UnauthorizedException("Email already registered");
    }

    const role = dto.role ?? "CUSTOMER";
    const username =
      dto.username?.trim() ||
      slugify(`${dto.fullName}-${randomBytes(3).toString("hex")}`);

    const user = await prisma.user.create({
      data: {
        email: dto.email,
        passwordHash: await hashPassword(dto.password),
        fullName: dto.fullName,
        phone: dto.phone,
        role,
        profile: {
          create: {
            username,
            displayName: dto.displayName?.trim() || dto.fullName,
          },
        },
        settings: { create: {} },
      },
      include: { profile: true },
    });

    if (role === "SELLER") {
      await prisma.seller.create({
        data: {
          userId: user.id,
          storeName: `${user.fullName}'s Store`,
          slug: slugify(`${user.fullName}-${user.id.slice(-4)}`),
          status: "PENDING",
        },
      });
    }

    if (role === "CUSTOMER") {
      await prisma.customer.create({ data: { userId: user.id } });
      await prisma.wallet.create({
        data: { customerId: (await prisma.customer.findUnique({ where: { userId: user.id } }))!.id },
      });
    }

    return this.issueTokens(user);
  }

  async login(dto: LoginDto, meta?: SessionMeta) {
    const user = await prisma.user.findUnique({
      where: { email: dto.email },
      include: { profile: true },
    });
    if (!user || !(await comparePassword(dto.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid credentials");
    }
    if (!user.isActive) {
      throw new UnauthorizedException("Account is disabled");
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    return this.issueTokens(user, meta);
  }

  async refresh(token: string, meta?: SessionMeta) {
    try {
      const { verifyRefreshToken } = await import("@openora/auth");
      const payload = verifyRefreshToken(token);
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        include: { profile: true },
      });
      if (!user || !user.isActive) {
        throw new UnauthorizedException("Invalid session");
      }
      const session = await prisma.userSession.findFirst({
        where: { userId: user.id, refreshTokenHash: hashToken(token) },
      });
      if (!session) {
        throw new UnauthorizedException("Session revoked");
      }
      return this.issueTokens(user, meta);
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await prisma.userSession.deleteMany({
        where: { userId, refreshTokenHash: hashToken(refreshToken) },
      });
      return { success: true };
    }
    await prisma.userSession.deleteMany({ where: { userId } });
    return { success: true };
  }

  private async issueTokens(
    user: { id: string; email: string; role: JwtUser["role"]; profile?: { username: string } | null },
    meta?: SessionMeta,
  ) {
    const jwtUser: JwtUser = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const accessToken = signAccessToken(jwtUser);
    const refreshToken = signRefreshToken(jwtUser);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_EXPIRES_DAYS);
    await prisma.userSession.create({
      data: {
        userId: user.id,
        refreshTokenHash: hashToken(refreshToken),
        device: meta?.device,
        browser: meta?.browser,
        ip: meta?.ip,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.profile?.username,
        role: user.role,
      },
    };
  }
}

export type SessionMeta = {
  device?: string;
  browser?: string;
  ip?: string;
};
