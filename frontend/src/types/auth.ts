export type Role = 'user' | 'admin';

export interface User {
  id: number;
  email: string;
  name: string | null;
  role: Role;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Dataset {
  id: number;
  title: string;
  description: string | null;
  category: string;
  rowCount: number;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
}