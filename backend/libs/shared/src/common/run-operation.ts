import { HttpException, HttpStatus } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

import { ServiceResult, serviceError, serviceSuccess } from '../dto/service-result';

export async function runOperation<T>(operation: () => Promise<T>, i18n: I18nService): Promise<ServiceResult<T>> {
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

    return serviceError(String(HttpStatus.INTERNAL_SERVER_ERROR), i18n.t('common.INTERNAL_SERVER_ERROR'));
  }
}
