import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { BusinessService } from "./business.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

@Controller("business")
export class BusinessController {
  constructor(private readonly business: BusinessService) {}

  @Get("me")
  @Auth()
  me(@CurrentUser() user: JwtUser) {
    return this.business.ensureProfile(user);
  }

  @Get("profile/:username")
  @Auth()
  profile(@Param("username") username: string) {
    return this.business.getProfile(username);
  }

  @Put("me")
  @Auth()
  update(
    @CurrentUser() user: JwtUser,
    @Body() dto: { accountType?: string; bio?: string; website?: string; verifiedStatus?: string },
  ) {
    return this.business.updateProfile(user, dto);
  }

  @Post("me/verify")
  @Auth()
  verify(@CurrentUser() user: JwtUser, @Body() body: { notes?: string }) {
    return this.business.requestVerification(user, body.notes);
  }

  @Get("me/pages")
  @Auth()
  pages(@CurrentUser() user: JwtUser) {
    return this.business.listPages(user);
  }

  @Post("pages")
  @Auth()
  createPage(
    @CurrentUser() user: JwtUser,
    @Body()
    dto: {
      name: string;
      about?: string;
      website?: string;
      contactEmail?: string;
      contactPhone?: string;
      businessHours?: unknown;
      location?: string;
      logoMediaId?: string;
      coverMediaId?: string;
    },
  ) {
    return this.business.createPage(user, dto);
  }

  @Put("pages/:id")
  @Auth()
  updatePage(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: Record<string, unknown>) {
    return this.business.updatePage(user, id, dto);
  }

  @Delete("pages/:id")
  @Auth()
  deletePage(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.business.deletePage(user, id);
  }

  @Post("company-pages")
  @Auth()
  createCompany(
    @CurrentUser() user: JwtUser,
    @Body()
    dto: {
      name: string;
      about?: string;
      website?: string;
      industry?: string;
      employeesCount?: number;
      location?: string;
      logoMediaId?: string;
      coverMediaId?: string;
    },
  ) {
    return this.business.createCompanyPage(user, dto);
  }
}
