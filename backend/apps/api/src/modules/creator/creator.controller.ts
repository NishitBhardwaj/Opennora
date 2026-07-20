import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { CreatorService } from "./creator.service";

@Controller("creator")
export class CreatorController {
  constructor(private readonly creator: CreatorService) {}

  @Get("analytics")
  @Auth()
  summary(@CurrentUser() user: JwtUser) {
    return this.creator.summary(user);
  }

  @Post("analytics")
  @Auth()
  record(@CurrentUser() user: JwtUser, @Body() body: { metrics: any }) {
    return this.creator.recordMetrics(user, body.metrics);
  }
}
