import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ProfilesService } from "./profiles.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { UpdateProfileDto } from "./dto/profile.dto";

@Controller("profile")
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get()
  @Auth()
  getOwn(@CurrentUser() user: JwtUser) {
    return this.profilesService.getOwn(user.sub);
  }

  @Get(":username")
  getByUsername(@Param("username") username: string) {
    return this.profilesService.getByUsername(username);
  }

  @Put()
  @Auth()
  update(@CurrentUser() user: JwtUser, @Body() dto: UpdateProfileDto) {
    return this.profilesService.update(user.sub, dto);
  }
}
