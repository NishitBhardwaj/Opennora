import { IsOptional, IsString, IsIn } from "class-validator";

export class UpdateSettingsDto {
  @IsOptional()
  @IsIn(["dark", "light", "system"])
  theme?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  privacy?: Record<string, unknown>;

  @IsOptional()
  notifications?: Record<string, unknown>;
}
