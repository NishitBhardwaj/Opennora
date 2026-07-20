import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateCouponDto {
  @IsString()
  code: string;

  @IsEnum(["PERCENTAGE", "FLAT", "BOGO", "FREE_SHIPPING"])
  type: "PERCENTAGE" | "FLAT" | "BOGO" | "FREE_SHIPPING";

  @IsNumber()
  value: number;

  @IsOptional()
  @IsEnum(["GLOBAL", "SELLER", "PRODUCT"])
  scope?: "GLOBAL" | "SELLER" | "PRODUCT";

  @IsOptional()
  @IsString()
  sellerId?: string;

  @IsOptional()
  @IsString()
  productId?: string;

  @IsOptional()
  @IsNumber()
  minCartValue?: number;

  @IsOptional()
  @IsNumber()
  maxDiscount?: number;
}

export class ValidateCouponDto {
  @IsString()
  code: string;

  @IsNumber()
  subtotal: number;

  @IsOptional()
  @IsString()
  sellerSlug?: string;
}
