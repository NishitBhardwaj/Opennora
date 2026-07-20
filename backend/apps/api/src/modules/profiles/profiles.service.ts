import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@openora/database";

@Injectable()
export class ProfilesService {
  async getOwn(userId: string) {
    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException("Profile not found");
    return profile;
  }

  async getByUsername(username: string) {
    const profile = await prisma.profile.findUnique({ where: { username } });
    if (!profile) throw new NotFoundException("Profile not found");
    return profile;
  }

  async update(
    userId: string,
    data: {
      displayName?: string;
      bio?: string;
      location?: string;
      website?: string;
      avatarUrl?: string;
      coverUrl?: string;
    },
  ) {
    return prisma.profile.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        username: `user_${userId.slice(-8)}`,
        displayName: data.displayName ?? "New User",
        ...data,
      },
    });
  }
}
