import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { sendNotification } from "@openora/notifications";
import { IsBoolean, IsOptional, IsString } from "class-validator";
import { NotificationsService } from "./notifications.service";

class NotificationPrefDto {
  @IsOptional() @IsBoolean() email?: boolean;
  @IsOptional() @IsBoolean() sms?: boolean;
  @IsOptional() @IsBoolean() push?: boolean;
  @IsOptional() @IsBoolean() inApp?: boolean;
}

class NotifyDto {
  @IsString() to: string;
  @IsString() template:
    | "ORDER_CONFIRMATION"
    | "PASSWORD_RESET"
    | "EMAIL_VERIFICATION"
    | "STOCK_ALERT"
    | "SELLER_APPROVED";
  @IsOptional() data?: Record<string, string>;
}

@Controller("notifications")
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get("preferences")
  @Auth()
  async preferences(@CurrentUser() user: JwtUser) {
    return prisma.notificationPreference.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub },
      update: {},
    });
  }

  @Put("preferences")
  @Auth()
  async updatePreferences(@CurrentUser() user: JwtUser, @Body() dto: NotificationPrefDto) {
    return prisma.notificationPreference.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub, ...(dto as any) },
      update: { ...(dto as any) },
    });
  }

  @Get()
  @Auth()
  list(@CurrentUser() user: JwtUser) {
    return prisma.notification.findMany({
      where: { userId: user.sub },
      orderBy: { createdAt: "desc" },
    });
  }

  @Post("send")
  async send(@Body() dto: NotifyDto) {
    await sendNotification({ to: dto.to, template: dto.template, data: dto.data });
    return { sent: true };
  }

  @Patch(":id/read")
  @Auth()
  async markRead(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.notifications.markRead(id, user.sub);
  }

  @Patch("read/all")
  @Auth()
  async markAllRead(@CurrentUser() user: JwtUser) {
    return this.notifications.markAllRead(user.sub);
  }

  @Delete(":id")
  @Auth()
  async remove(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.notifications.remove(id, user.sub);
  }

  @Post("seed")
  @Auth()
  async seed(@CurrentUser() user: JwtUser) {
    const samples = [
      { category: "SYSTEM" as const, type: "WELCOME", title: "Welcome to Opennora", body: "Complete your profile to get started." },
      { category: "SOCIAL" as const, type: "FOLLOW", title: "New follower", body: "@maya started following you." },
      { category: "MARKETPLACE" as const, type: "ORDER", title: "Order shipped", body: "Your order #1024 is on the way." },
      { category: "JOBS" as const, type: "RECOMMEND", title: "Job match", body: "3 new roles match your skills." },
    ];
    await prisma.notification.createMany({
      data: samples.map((s) => ({ ...s, userId: user.sub })),
    });
    return { seeded: samples.length };
  }
}
