import { NotificationChannel } from '../enums/notification-channel.enum';
import { UserRole } from '../enums/user-role.enum';

export interface TokenPayload {
  sub: string;
  username: string;
  role: UserRole;
}

export interface IssueTokenResult {
  access_token: string;
}

export interface ValidateCredentialsPayload {
  username: string;
  password: string;
}

export interface ValidatedUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface GenerateOtpPayload {
  userId: string;
}

export interface GeneratedOtp {
  code: string;
  email: string;
  username: string;
}

export interface ValidateOtpPayload {
  userId: string;
  code: string;
}

export interface SendOtpEmailPayload {
  channel: NotificationChannel;
  email: string;
  username: string;
  code: string;
}
