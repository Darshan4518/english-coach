import { apiClient } from "@/lib/api-client";
import type { AuthUser } from "./store";

export async function login(values: { email: string; password: string }) {
  const { data } = await apiClient.post<{ token: string; user: AuthUser }>("/auth/login", values);
  return data;
}
