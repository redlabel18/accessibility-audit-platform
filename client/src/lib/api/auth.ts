import { apiRequest } from "@/lib/api-client";
import type {
  GetMeResponse,
  LoginPayload,
  LoginResponse,
  LogoutResponse,
  RegisterPayload,
  RegisterResponse,
} from "@/types";

export async function registerUser(
  payload: RegisterPayload
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: payload,
    skipUnauthorizedHandler: true,
  });
}

export async function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: payload,
    skipUnauthorizedHandler: true,
  });
}

export async function getMe(signal?: AbortSignal): Promise<GetMeResponse> {
  return apiRequest<GetMeResponse>("/api/auth/me", {
    method: "GET",
    signal,
    skipUnauthorizedHandler: true,
  });
}

export async function logoutUser(): Promise<LogoutResponse> {
  return apiRequest<LogoutResponse>("/api/auth/logout", {
    method: "POST",
    skipUnauthorizedHandler: true,
  });
}
