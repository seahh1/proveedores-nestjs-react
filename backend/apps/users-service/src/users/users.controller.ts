import { Controller, HttpException, HttpStatus } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { ServiceResult, UsersPatterns, serviceError, serviceSuccess } from '@app/shared';
import type {
  GenerateOtpPayload,
  GeneratedOtp,
  ValidateCredentialsPayload,
  ValidateOtpPayload,
  ValidatedUser,
} from '@app/shared';

import { OtpService } from './otp.service';
import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
  ) {}

  @MessagePattern(UsersPatterns.VALIDATE_CREDENTIALS)
  async validateCredentials(payload: ValidateCredentialsPayload): Promise<ServiceResult<ValidatedUser>> {
    return this.runOperation(async () => {
      const user = await this.usersService.validateCredentials(payload.username, payload.password);
      return { id: user.id, username: user.username, email: user.email, role: user.role };
    });
  }

  @MessagePattern(UsersPatterns.GENERATE_OTP)
  async generateOtp(payload: GenerateOtpPayload): Promise<ServiceResult<GeneratedOtp>> {
    return this.runOperation(async () => {
      const user = await this.usersService.findById(payload.userId);
      const code = await this.otpService.generate(user);
      await this.usersService.save(user);

      return { code, email: user.email, username: user.username };
    });
  }

  @MessagePattern(UsersPatterns.VALIDATE_OTP)
  async validateOtp(payload: ValidateOtpPayload): Promise<ServiceResult<ValidatedUser>> {
    return this.runOperation(async () => {
      const user = await this.usersService.findById(payload.userId);
      await this.otpService.validate(user, payload.code);
      await this.usersService.save(user);

      return { id: user.id, username: user.username, email: user.email, role: user.role };
    });
  }

  private async runOperation<T>(operation: () => Promise<T>): Promise<ServiceResult<T>> {
    try {
      const data = await operation();
      return serviceSuccess(data);
    } catch (error) {
      if (error instanceof HttpException) {
        const status = error.getStatus();
        const response = error.getResponse();

        if (typeof response === 'string') {
          return serviceError(String(status), response);
        }

        const message = (response as { message?: string }).message ?? error.message;
        return serviceError(String(status), message);
      }

      return serviceError(String(HttpStatus.INTERNAL_SERVER_ERROR), 'Internal server error');
    }
  }
}
