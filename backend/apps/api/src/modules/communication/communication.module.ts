import { Module } from "@nestjs/common";
import { ChatController, SupportController } from "./communication.controller";

@Module({
  controllers: [ChatController, SupportController],
})
export class CommunicationModule {}
