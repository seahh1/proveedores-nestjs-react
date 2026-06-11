export const TokenPatterns = {
  ISSUE: 'token.issue',
  REFRESH: 'token.refresh',
} as const;

export const UsersPatterns = {
  VALIDATE_CREDENTIALS: 'users.validate-credentials',
  GENERATE_OTP: 'users.generate-otp',
  VALIDATE_OTP: 'users.validate-otp',
  STORE_REFRESH_TOKEN: 'users.store-refresh-token',
  VALIDATE_REFRESH_TOKEN: 'users.validate-refresh-token',
  REVOKE_REFRESH_TOKEN: 'users.revoke-refresh-token',
} as const;

export const ProveedoresPatterns = {
  FIND_ALL: 'proveedores.find-all',
  FIND_ONE: 'proveedores.find-one',
  CREATE: 'proveedores.create',
  UPDATE: 'proveedores.update',
  DELETE: 'proveedores.delete',
} as const;

export const NotificationsPatterns = {
  SEND_OTP_EMAIL: 'notifications.send-otp-email',
} as const;
