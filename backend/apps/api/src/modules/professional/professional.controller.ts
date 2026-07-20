import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards, UseInterceptors, UploadedFile } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { ProfessionalService } from "./professional.service";

@Controller("professional")
export class ProfessionalController {
  constructor(private readonly professional: ProfessionalService) {}

  @Get("me")
  @Auth()
  me(@CurrentUser() user: JwtUser) {
    return this.professional.ensure(user);
  }

  @Get("u/:username")
  @Auth()
  byUsername(@Param("username") username: string) {
    return this.professional.getByUsername(username);
  }

  @Put("me")
  @Auth()
  update(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.professional.update(user, body);
  }

  @Post("me/experiences")
  @Auth()
  addExperience(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.professional.addExperience(user, body);
  }

  @Put("me/experiences/:id")
  @Auth()
  updateExperience(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() body: any) {
    return this.professional.updateExperience(user, id, body);
  }

  @Delete("me/experiences/:id")
  @Auth()
  removeExperience(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removeExperience(user, id);
  }

  @Post("me/educations")
  @Auth()
  addEducation(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.professional.addEducation(user, body);
  }

  @Delete("me/educations/:id")
  @Auth()
  removeEducation(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removeEducation(user, id);
  }

  @Post("me/skills")
  @Auth()
  addSkill(@CurrentUser() user: JwtUser, @Body() body: { name: string }) {
    return this.professional.addSkill(user, body.name);
  }

  @Delete("me/skills/:id")
  @Auth()
  removeSkill(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removeSkill(user, id);
  }

  @Post("me/skills/:id/endorse")
  @Auth()
  endorse(@Param("id") id: string) {
    return this.professional.endorseSkill(id);
  }

  @Post("me/certifications")
  @Auth()
  addCertification(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.professional.addCertification(user, body);
  }

  @Delete("me/certifications/:id")
  @Auth()
  removeCertification(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removeCertification(user, id);
  }

  @Post("me/languages")
  @Auth()
  addLanguage(@CurrentUser() user: JwtUser, @Body() body: { name: string; proficiency?: string }) {
    return this.professional.addLanguage(user, body);
  }

  @Delete("me/languages/:id")
  @Auth()
  removeLanguage(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removeLanguage(user, id);
  }

  @Post("me/portfolios")
  @Auth()
  addPortfolio(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.professional.addPortfolio(user, body);
  }

  @Delete("me/portfolios/:id")
  @Auth()
  removePortfolio(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removePortfolio(user, id);
  }

  @Post("me/resumes")
  @Auth()
  createResume(@CurrentUser() user: JwtUser, @Body() body: { title: string; data: any }) {
    return this.professional.createResume(user, body);
  }

  @Get("resumes/:token")
  @Auth()
  resumeByToken(@Param("token") token: string) {
    return this.professional.getResumeByToken(token);
  }

  @Delete("me/resumes/:id")
  @Auth()
  removeResume(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.professional.removeResume(user, id);
  }
}
