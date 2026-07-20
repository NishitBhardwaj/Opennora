import { Module } from "@nestjs/common";
import { BusinessController } from "./business.controller";
import { BusinessService } from "./business.service";
import { SellerController } from "./seller.controller";
import { StoresModule } from "../stores/stores.module";

@Module({
  imports: [StoresModule],
  controllers: [BusinessController, SellerController],
  providers: [BusinessService],
  exports: [BusinessService],
})
export class BusinessModule {}
