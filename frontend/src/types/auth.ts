export type UserRole = 'ADMIN' | 'STAFF' | 'CLIENT';

export interface User {
  id: number;
  username: string;
  role: UserRole;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  password: string;
  role?: UserRole;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

