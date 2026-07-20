import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";

@Controller("users")
export class UsersController {
  @Get("me")
  @Auth()
  async me(@CurrentUser() user: JwtUser) {
    return prisma.user.findUnique({
      where: { id: user.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        emailVerified: true,
        profile: true,
        settings: true,
        seller: { select: { id: true, storeName: true, slug: true, status: true } },
        customer: { select: { id: true } },
      },
    });
  }

  @Get(":username")
  async byUsername(@Param("username") username: string) {
    return prisma.profile.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        coverUrl: true,
        verified: true,
        location: true,
        website: true,
        user: { select: { id: true, role: true } },
      },
    });
  }
}
