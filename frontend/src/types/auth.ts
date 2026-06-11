export enum UserRole {
  ADMIN = 'admin',
  EJECUTIVO = 'ejecutivo',
}

export interface AuthUser {
  username: string;
  role: UserRole;
}
