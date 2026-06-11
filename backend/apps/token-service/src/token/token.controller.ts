import { Controller } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MessagePattern } from '@nestjs/microservices';
import { IssueTokenResult, ServiceResult, TokenPatterns, serviceSuccess } from '@app/shared';
import type { TokenPayload } from '@app/shared';

@Controller()
export class TokenController {
  constructor(private readonly jwtService: JwtService) {}

  @MessagePattern(TokenPatterns.ISSUE)
  async issue(payload: TokenPayload): Promise<ServiceResult<IssueTokenResult>> {
    const access_token = await this.jwtService.signAsync({
      sub: payload.sub,
      username: payload.username,
      role: payload.role,
    });

    return serviceSuccess({ access_token });
  }
}
