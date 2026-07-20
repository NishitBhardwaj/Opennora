import { Injectable, BadRequestException } from "@nestjs/common";
import { randomBytes } from "crypto";
import { extname, join } from "path";
import { mkdir, writeFile } from "fs/promises";
import { prisma } from "@openora/database";

const ROOT = process.env.MEDIA_ROOT ?? "media";
const PUBLIC_BASE = process.env.MEDIA_PUBLIC_BASE ?? "/media";

const ALLOWED: Record<string, string[]> = {
  avatar: [".jpg", ".jpeg", ".png", ".webp", ".gif"],
  cover: [".jpg", ".jpeg", ".png", ".webp"],
  post: [".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm"],
  story: [".jpg", ".jpeg", ".png", ".webp", ".mp4"],
  video: [".mp4", ".webm", ".mov"],
  product: [".jpg", ".jpeg", ".png", ".webp", ".gif"],
  chat: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
  document: [".pdf", ".doc", ".docx", ".txt"],
};

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

@Injectable()
export class MediaService {
  async upload(
    ownerId: string,
    ownerType: string,
    kind: string,
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
  ) {
    const allowed = ALLOWED[kind];
    if (!allowed) throw new BadRequestException(`Unknown media kind: ${kind}`);
    const ext = extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      throw new BadRequestException(`Unsupported file type for ${kind}`);
    }
    if (file.size > MAX_BYTES) {
      throw new BadRequestException("File exceeds 10MB limit");
    }

    const dir = join(ROOT, kind);
    await mkdir(dir, { recursive: true });
    const filename = `${randomBytes(12).toString("hex")}${ext}`;
    await writeFile(join(dir, filename), file.buffer);

    const url = `${PUBLIC_BASE}/${kind}/${filename}`;
    return prisma.mediaAsset.create({
      data: {
        ownerId,
        ownerType,
        kind,
        url,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      },
    });
  }
}
