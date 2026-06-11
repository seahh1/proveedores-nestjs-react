import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { I18nService } from 'nestjs-i18n';
import {
  LoginDto,
  NotificationChannel,
  NotificationsPatterns,
  RefreshTokenDto,
  ServiceResult,
  TokenPatterns,
  UsersPatterns,
  ValidateOtpDto,
} from '@app/shared';
import type {
  GeneratedOtp,
  IssueTokenResult,
  SendOtpEmailPayload,
  TokenPayload,
  ValidatedUser,
} from '@app/shared';

import {
  NOTIFICATIONS_SERVICE_CLIENT,
  TOKEN_SERVICE_CLIENT,
  USERS_SERVICE_CLIENT,
} from '../clients/clients.constants';
import { unwrapResult } from '../common/unwrap-result';
import { LoginResponseDto } from './dto/login-response.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USERS_SERVICE_CLIENT) private readonly usersClient: ClientProxy,
    @Inject(TOKEN_SERVICE_CLIENT) private readonly tokenClient: ClientProxy,
    @Inject(NOTIFICATIONS_SERVICE_CLIENT) private readonly notificationsClient: ClientProxy,
    private readonly jwtService: JwtService,
    private readonly i18n: I18nService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const credentialsResult = await firstValueFrom<ServiceResult<ValidatedUser>>(
      this.usersClient.send(UsersPatterns.VALIDATE_CREDENTIALS, dto),
    );
    const user = unwrapResult(credentialsResult);

    const otpResult = await firstValueFrom<ServiceResult<GeneratedOtp>>(
      this.usersClient.send(UsersPatterns.GENERATE_OTP, { userId: user.id }),
    );
    const otp = unwrapResult(otpResult);

    const notificationPayload: SendOtpEmailPayload = {
      channel: NotificationChannel.EMAIL,
      email: otp.email,
      username: otp.username,
      code: otp.code,
    };
    this.notificationsClient.emit(NotificationsPatterns.SEND_OTP_EMAIL, notificationPayload);

    return { userId: user.id, message: this.i18n.t('auth.OTP_SENT') };
  }

  async verifyOtp(dto: ValidateOtpDto): Promise<IssueTokenResult> {
    const otpResult = await firstValueFrom<ServiceResult<ValidatedUser>>(
      this.usersClient.send(UsersPatterns.VALIDATE_OTP, dto),
    );
    const user = unwrapResult(otpResult);

    const tokenPayload: TokenPayload = { sub: user.id, username: user.username, role: user.role };
    const tokenResult = await firstValueFrom<ServiceResult<IssueTokenResult>>(
      this.tokenClient.send(TokenPatterns.ISSUE, tokenPayload),
    );
    const tokens = unwrapResult(tokenResult);

    await this.storeRefreshToken(user.id, tokens);

    return tokens;
  }

  async refresh(dto: RefreshTokenDto): Promise<IssueTokenResult> {
    const decoded = this.jwtService.decode<TokenPayload>(dto.refreshToken);
    if (!decoded?.sub) {
      throw new UnauthorizedException(this.i18n.t('auth.INVALID_REFRESH_TOKEN'));
    }

    const validateResult = await firstValueFrom<ServiceResult<ValidatedUser>>(
      this.usersClient.send(UsersPatterns.VALIDATE_REFRESH_TOKEN, {
        userId: decoded.sub,
        refreshToken: dto.refreshToken,
      }),
    );
    const user = unwrapResult(validateResult);

    const tokenResult = await firstValueFrom<ServiceResult<IssueTokenResult>>(
      this.tokenClient.send(TokenPatterns.REFRESH, { refreshToken: dto.refreshToken }),
    );
    const tokens = unwrapResult(tokenResult);

    await this.storeRefreshToken(user.id, tokens);

    return tokens;
  }

  async logout(userId: string): Promise<void> {
    const result = await firstValueFrom<ServiceResult<void>>(
      this.usersClient.send(UsersPatterns.REVOKE_REFRESH_TOKEN, { userId }),
    );
    unwrapResult(result);
  }

  private async storeRefreshToken(userId: string, tokens: IssueTokenResult): Promise<void> {
    const result = await firstValueFrom<ServiceResult<void>>(
      this.usersClient.send(UsersPatterns.STORE_REFRESH_TOKEN, {
        userId,
        refreshToken: tokens.refresh_token,
        expiresAt: tokens.refresh_token_expires,
      }),
    );
    unwrapResult(result);
  }
}
