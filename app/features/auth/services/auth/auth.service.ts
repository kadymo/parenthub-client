import { api } from "@/services/api/api.service";

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export class AuthService {
  static async login(credentials: unknown): Promise<LoginResponse> {
    // This will use the decoupled api, with logging and AppError handling automatically
    return api.post<LoginResponse>("/auth/login", credentials);
  }

  static async logout(): Promise<void> {
    return api.post<void>("/auth/logout");
  }

  static async getCurrentUser(): Promise<LoginResponse["user"]> {
    return api.get<LoginResponse["user"]>("/auth/me");
  }
}
