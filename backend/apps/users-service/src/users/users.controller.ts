import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { I18nService } from 'nestjs-i18n';
import { ServiceResult, UsersPatterns, runOperation } from '@app/shared';
import type {
  GenerateOtpPayload,
  GeneratedOtp,
  StoreRefreshTokenPayload,
  ValidateCredentialsPayload,
  ValidateOtpPayload,
  ValidateRefreshTokenPayload,
  ValidatedUser,
} from '@app/shared';

import { OtpService } from './otp.service';
import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
    private readonly i18n: I18nService,
  ) {}

  @MessagePattern(UsersPatterns.VALIDATE_CREDENTIALS)
  async validateCredentials(payload: ValidateCredentialsPayload): Promise<ServiceResult<ValidatedUser>> {
    return runOperation(async () => {
      const user = await this.usersService.validateCredentials(payload.username, payload.password);
      return { id: user.id, username: user.username, email: user.email, role: user.role };
    }, this.i18n);
  }

  @MessagePattern(UsersPatterns.GENERATE_OTP)
  async generateOtp(payload: GenerateOtpPayload): Promise<ServiceResult<GeneratedOtp>> {
    return runOperation(async () => {
      const user = await this.usersService.findById(payload.userId);
      const code = await this.otpService.generate(user);
      await this.usersService.save(user);

      return { code, email: user.email, username: user.username };
    }, this.i18n);
  }

  @MessagePattern(UsersPatterns.VALIDATE_OTP)
  async validateOtp(payload: ValidateOtpPayload): Promise<ServiceResult<ValidatedUser>> {
    return runOperation(async () => {
      const user = await this.usersService.findById(payload.userId);
      await this.otpService.validate(user, payload.code);
      await this.usersService.save(user);

      return { id: user.id, username: user.username, email: user.email, role: user.role };
    }, this.i18n);
  }

  @MessagePattern(UsersPatterns.STORE_REFRESH_TOKEN)
  async storeRefreshToken(payload: StoreRefreshTokenPayload): Promise<ServiceResult<void>> {
    return runOperation(
      () => this.usersService.storeRefreshToken(payload.userId, payload.refreshToken, new Date(payload.expiresAt)),
      this.i18n,
    );
  }

  @MessagePattern(UsersPatterns.VALIDATE_REFRESH_TOKEN)
  async validateRefreshToken(payload: ValidateRefreshTokenPayload): Promise<ServiceResult<ValidatedUser>> {
    return runOperation(async () => {
      const user = await this.usersService.validateRefreshToken(payload.userId, payload.refreshToken);
      return { id: user.id, username: user.username, email: user.email, role: user.role };
    }, this.i18n);
  }

  @MessagePattern(UsersPatterns.REVOKE_REFRESH_TOKEN)
  async revokeRefreshToken(payload: { userId: string }): Promise<ServiceResult<void>> {
    return runOperation(() => this.usersService.revokeRefreshToken(payload.userId), this.i18n);
  }
}
