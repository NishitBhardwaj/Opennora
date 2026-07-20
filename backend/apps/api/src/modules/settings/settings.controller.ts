import { Body, Controller, Get, Put, UseGuards } from "@nestjs/common";
import { SettingsService } from "./settings.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { UpdateSettingsDto } from "./dto/settings.dto";

@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @Auth()
  get(@CurrentUser() user: JwtUser) {
    return this.settingsService.get(user.sub);
  }

  @Put()
  @Auth()
  update(@CurrentUser() user: JwtUser, @Body() dto: UpdateSettingsDto) {
    return this.settingsService.update(user.sub, dto);
  }
}
