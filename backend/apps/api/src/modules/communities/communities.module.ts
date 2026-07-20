import { Module } from "@nestjs/common";
import { CommunitiesController, GroupsController, ForumsController, EventsController } from "./communities.controller";
import { CommunitiesService, GroupsService, ForumsService, EventsService } from "./communities.service";

@Module({
  controllers: [CommunitiesController, GroupsController, ForumsController, EventsController],
  providers: [CommunitiesService, GroupsService, ForumsService, EventsService],
  exports: [CommunitiesService, GroupsService, ForumsService, EventsService],
})
export class CommunitiesModule {}
