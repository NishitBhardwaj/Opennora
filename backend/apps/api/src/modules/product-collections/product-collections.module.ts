import { Module } from "@nestjs/common";
import { ProductCollectionsController } from "./product-collections.controller";
import { CollectionsService } from "./product-collections.service";

@Module({
  controllers: [ProductCollectionsController],
  providers: [CollectionsService],
  exports: [CollectionsService],
})
export class ProductCollectionsModule {}
