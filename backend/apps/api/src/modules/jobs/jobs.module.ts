import { Module } from "@nestjs/common";
import { JobsController, CompaniesController } from "./jobs.controller";
import { JobsService, CompaniesService } from "./jobs.service";

@Module({
  controllers: [JobsController, CompaniesController],
  providers: [JobsService, CompaniesService],
  exports: [JobsService, CompaniesService],
})
export class JobsModule {}
