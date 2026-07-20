import { Module } from "@nestjs/common";
import { ReviewsShareController } from "./reviews-share.controller";
import { ReviewsShareService } from "./reviews-share.service";
import { NotificationsModule } from "../notifications/notifications.module";
import { RealtimeModule } from "../realtime/realtime.module";

@Module({
  imports: [NotificationsModule, RealtimeModule],
  controllers: [ReviewsShareController],
  providers: [ReviewsShareService],
  exports: [ReviewsShareService],
})
export class ReviewsShareModule {}
