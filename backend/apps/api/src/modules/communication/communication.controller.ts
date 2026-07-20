import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";
import { prisma } from "@openora/database";
import { IsOptional, IsString } from "class-validator";

class StartConversationDto {
  @IsString() sellerId: string;
  @IsOptional() @IsString() subject?: string;
}

class SendMessageDto {
  @IsString() body: string;
}

class CreateTicketDto {
  @IsString() subject: string;
  @IsOptional() @IsString() body?: string;
  @IsOptional() @IsString() priority?: string;
}

class TicketReplyDto {
  @IsString() body: string;
}

@Controller("chat")
export class ChatController {
  @Post("conversations")
  @Auth("CUSTOMER")
  async start(@CurrentUser() user: JwtUser, @Body() dto: StartConversationDto) {
    return prisma.conversation.create({
      data: {
        customerId: user.sub,
        sellerId: dto.sellerId,
        subject: dto.subject,
      },
    });
  }

  @Get("conversations")
  @Auth()
  list(@CurrentUser() user: JwtUser) {
    return prisma.conversation.findMany({
      where: { OR: [{ customerId: user.sub }, { sellerId: user.role === "SELLER" ? user.sub : undefined }] },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  @Get("conversations/:id")
  @Auth()
  one(@Param("id") id: string) {
    return prisma.conversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  @Post("conversations/:id/messages")
  @Auth()
  async send(
    @CurrentUser() user: JwtUser,
    @Param("id") id: string,
    @Body() dto: SendMessageDto,
  ) {
    const role = user.role === "SELLER" ? "SELLER" : "CUSTOMER";
    await prisma.conversation.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
    return prisma.chatMessage.create({
      data: { conversationId: id, senderId: user.sub, senderRole: role, body: dto.body },
    });
  }
}

@Controller("support")
export class SupportController {
  @Post("tickets")
  @Auth()
  async create(@CurrentUser() user: JwtUser, @Body() dto: CreateTicketDto) {
    return prisma.supportTicket.create({
      data: {
        userId: user.sub,
        subject: dto.subject,
        body: dto.body ?? "",
        priority: dto.priority ?? "NORMAL",
      },
    });
  }

  @Get("tickets")
  @Auth()
  list(@CurrentUser() user: JwtUser) {
    return prisma.supportTicket.findMany({
      where: { userId: user.sub },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  @Post("tickets/:id/reply")
  @Auth()
  async reply(
    @CurrentUser() user: JwtUser,
    @Param("id") id: string,
    @Body() dto: TicketReplyDto,
  ) {
    return prisma.ticketReply.create({
      data: { ticketId: id, authorId: user.sub, authorRole: user.role, body: dto.body },
    });
  }
}
