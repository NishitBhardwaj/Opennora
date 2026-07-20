import { Module } from "@nestjs/common";
import { SellersController } from "./sellers.controller";
import { SellerFeaturesController } from "./seller-features.controller";

@Module({
  controllers: [SellersController, SellerFeaturesController],
})
export class SellersModule {}
