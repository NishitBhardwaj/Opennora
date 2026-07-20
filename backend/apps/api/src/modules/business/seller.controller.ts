import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { BusinessService } from "./business.service";
import { StoresService } from "../stores/stores.service";
import { Auth } from "../../common/decorators/auth.decorator";

@Controller("seller")
export class SellerController {
  constructor(
    private readonly business: BusinessService,
    private readonly stores: StoresService,
  ) {}

  @Get(":sellerId/business")
  @Auth()
  businessProfile(@Param("sellerId") sellerId: string) {
    return this.business.getProfileBySeller(sellerId);
  }

  @Get(":sellerId/store")
  @Auth()
  store(@Param("sellerId") sellerId: string) {
    return this.stores.getBySeller(sellerId);
  }
}
