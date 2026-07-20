import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  Request,
} from "@nestjs/common";
import { AuthService, type SessionMeta } from "./auth.service";
import { RegisterDto, LoginDto, RefreshDto, LogoutDto } from "./dto/auth.dto";
import { Auth, CurrentUser } from "../../common/decorators/auth.decorator";
import type { JwtUser } from "@openora/common";

function sessionMeta(req: any): SessionMeta {
  const ua = req.headers?.["user-agent"] ?? "";
  return {
    device: ua.slice(0, 120),
    browser: req.headers?.["user-agent"] ?? "",
    ip: req.ip ?? req.socket?.remoteAddress,
  };
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto, @Req() req: any) {
    return this.authService.login(dto, sessionMeta(req));
  }

  @Post("refresh")
  refresh(@Body() dto: RefreshDto, @Req() req: any) {
    return this.authService.refresh(dto.refreshToken, sessionMeta(req));
  }

  @Post("logout")
  @Auth()
  logout(
    @CurrentUser() user: JwtUser,
    @Body() dto: LogoutDto,
    @Req() req: any,
  ) {
    const refresh = dto.refreshToken ?? req.headers?.["x-refresh-token"];
    return this.authService.logout(user.sub, refresh);
  }
}
