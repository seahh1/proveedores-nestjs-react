import { Controller, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { MessagePattern } from '@nestjs/microservices';
import ms from 'ms';
import { I18nService } from 'nestjs-i18n';
import { IssueTokenResult, ServiceResult, TokenPatterns, runOperation } from '@app/shared';
import type { RefreshTokenPayload, TokenPayload } from '@app/shared';

@Controller()
export class TokenController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly i18n: I18nService,
  ) {}

  @MessagePattern(TokenPatterns.ISSUE)
  async issue(payload: TokenPayload): Promise<ServiceResult<IssueTokenResult>> {
    return runOperation(() => this.issueTokens(payload), this.i18n);
  }

  @MessagePattern(TokenPatterns.REFRESH)
  async refresh(payload: RefreshTokenPayload): Promise<ServiceResult<IssueTokenResult>> {
    return runOperation(async () => {
      try {
        const decoded = await this.jwtService.verifyAsync<TokenPayload>(payload.refreshToken, {
          secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        });
        return this.issueTokens({ sub: decoded.sub, username: decoded.username, role: decoded.role });
      } catch {
        throw new UnauthorizedException(this.i18n.t('auth.INVALID_REFRESH_TOKEN'));
      }
    }, this.i18n);
  }

  private async issueTokens(payload: TokenPayload): Promise<IssueTokenResult> {
    const tokenPayload = { sub: payload.sub, username: payload.username, role: payload.role };
    const refreshExpiresIn = (this.config.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d') as ms.StringValue;

    const access_token = await this.jwtService.signAsync(tokenPayload);
    const refresh_token = await this.jwtService.signAsync(tokenPayload, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: refreshExpiresIn,
    });

    const refresh_token_expires = new Date(Date.now() + ms(refreshExpiresIn)).toISOString();

    return { access_token, refresh_token, refresh_token_expires };
  }
}
