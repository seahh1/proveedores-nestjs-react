export interface ServiceError {
  code: string;
  message: string;
}

export interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: ServiceError;
}

export function serviceSuccess<T>(data: T): ServiceResult<T> {
  return { success: true, data };
}

export function serviceError<T>(code: string, message: string): ServiceResult<T> {
  return { success: false, error: { code, message } };
}
