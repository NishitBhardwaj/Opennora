import { Injectable } from "@nestjs/common";
import { prisma } from "@openora/database";

@Injectable()
export class SettingsService {
  async get(userId: string) {
    return prisma.userSettings.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async update(
    userId: string,
    data: {
      theme?: string;
      language?: string;
      privacy?: any;
      notifications?: any;
    },
  ) {
    return prisma.userSettings.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }
}
