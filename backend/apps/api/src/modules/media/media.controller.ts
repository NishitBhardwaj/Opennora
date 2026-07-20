import {
  BadRequestException,
  Controller,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { MediaService } from "./media.service";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

// Minimal structural type for an uploaded file (avoids @types/multer dependency).
type UploadedFileLike = {
  fieldname: string;
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Controller("media")
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post("upload/:kind")
  @Auth()
  @UseInterceptors(FileInterceptor("file"))
  upload(
    @CurrentUser() user: JwtUser,
    @UploadedFile() file: UploadedFileLike,
    @Param("kind") kind: string,
  ) {
    if (!file) throw new BadRequestException("No file provided");
    return this.mediaService.upload(user.sub, "USER", kind, file);
  }
}
