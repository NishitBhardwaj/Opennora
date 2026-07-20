import { IsArray, IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class CreatePostDto {
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  content?: string;

  @IsOptional()
  @IsEnum(["PUBLIC", "FOLLOWERS", "PRIVATE"])
  visibility?: "PUBLIC" | "FOLLOWERS" | "PRIVATE";

  // Array of MediaAsset ids (uploaded via /media/upload/post first)
  @IsOptional()
  @IsArray()
  mediaIds?: string[];

  // Optional loosely-coupled Marketplace product reference (prepared for Phase 3)
  @IsOptional()
  @IsString()
  productRef?: string;
}

export class UpdatePostDto {
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  content?: string;

  @IsOptional()
  @IsEnum(["PUBLIC", "FOLLOWERS", "PRIVATE"])
  visibility?: "PUBLIC" | "FOLLOWERS" | "PRIVATE";
}
