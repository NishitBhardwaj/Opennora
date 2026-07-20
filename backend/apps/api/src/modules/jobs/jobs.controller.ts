import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { JobsService, CompaniesService } from "./jobs.service";

@Controller("jobs")
export class JobsController {
  constructor(private readonly jobs: JobsService, private readonly companies: CompaniesService) {}

  @Get()
  @Auth()
  list(@Query() query: { category?: string; remote?: boolean; q?: string; companyId?: string; cursor?: string; limit?: number }) {
    return this.jobs.list(query);
  }

  @Get(":id")
  @Auth()
  get(@Param("id") id: string) {
    return this.jobs.get(id);
  }

  @Post()
  @Auth()
  create(@CurrentUser() user: JwtUser, @Body() body: any) {
    return this.jobs.create(user, body);
  }

  @Put(":id")
  @Auth()
  update(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() body: any) {
    return this.jobs.update(user, id, body);
  }

  @Post(":id/close")
  @Auth()
  close(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.jobs.close(user, id);
  }

  @Delete(":id")
  @Auth()
  remove(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.jobs.remove(user, id);
  }

  @Post(":id/apply")
  @Auth()
  apply(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() body: { resumeId?: string; coverLetter?: string }) {
    return this.jobs.apply(user, id, body);
  }

  @Get(":id/applications")
  @Auth()
  applications(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.jobs.listApplicationsForJob(user, id);
  }

  @Get("me/applications")
  @Auth()
  myApplications(@CurrentUser() user: JwtUser) {
    return this.jobs.myApplications(user);
  }

  @Put("applications/:applicationId/status")
  @Auth()
  setStatus(@CurrentUser() user: JwtUser, @Param("applicationId") applicationId: string, @Body() body: { status: string }) {
    return this.jobs.setApplicationStatus(user, applicationId, body.status);
  }
}

@Controller("companies")
export class CompaniesController {
  constructor(private readonly companies: CompaniesService) {}

  @Get()
  @Auth()
  list(@Query() query: { industry?: string; q?: string }) {
    return this.companies.list(query);
  }

  @Get(":id")
  @Auth()
  get(@Param("id") id: string) {
    return this.companies.get(id);
  }
}
