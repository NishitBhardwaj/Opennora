import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { BusinessAnalyticsService } from "./business-analytics.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("business-analytics")
export class BusinessAnalyticsController {
  constructor(private readonly analytics: BusinessAnalyticsService) {}

  @Post()
  @Auth()
  record(
    @CurrentUser() user: JwtUser,
    @Body() dto: { followers?: number; productViews?: number; productClicks?: number; storeVisits?: number; sales?: number; engagement?: number },
  ) {
    return this.analytics.record(user, dto);
  }

  @Get("summary")
  @Auth()
  summary(@CurrentUser() user: JwtUser) {
    return this.analytics.summary(user);
  }
}
