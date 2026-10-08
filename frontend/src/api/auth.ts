import { post, request } from "./client";
import type { User } from "../types";

export const authApi = {
  login: (email: string, password: string) => post<{ token: string }>("/auth/login", { email, password }),
  register: (name: string, email: string, password: string) => post("/auth/register", { name, email, password }),
  me: () => request<User>("/auth/me"),
  users: () => request<User[]>("/users"),
};
