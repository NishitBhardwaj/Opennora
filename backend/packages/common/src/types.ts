import type { Role } from "@prisma/client";

export type JwtUser = {
  sub: string;
  email: string;
  role: Role;
  sellerId?: string;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: Pagination;
};

export type Money = {
  amount: number;
  currency: string;
};
