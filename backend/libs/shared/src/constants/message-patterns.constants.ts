export const TokenPatterns = {
  ISSUE: 'token.issue',
} as const;

export const UsersPatterns = {
  VALIDATE_CREDENTIALS: 'users.validate-credentials',
  GENERATE_OTP: 'users.generate-otp',
  VALIDATE_OTP: 'users.validate-otp',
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
