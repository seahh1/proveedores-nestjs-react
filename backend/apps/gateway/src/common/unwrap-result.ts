import { HttpException } from '@nestjs/common';
import { ServiceResult } from '@app/shared';

export function unwrapResult<T>(result: ServiceResult<T>): T {
  if (!result.success || result.data === undefined) {
    const status = Number(result.error?.code) || 500;
    throw new HttpException(result.error?.message ?? 'Internal server error', status);
  }

  return result.data;
}
