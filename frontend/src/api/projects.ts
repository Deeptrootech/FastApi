import { post, request } from "./client";
import type { Member, Page, Project } from "../types";

export const projectsApi = {
  list: (offset = 0) => request<Page<Project>>(`/projects?offset=${offset}&limit=10`),
  get: (id: number) => request<Project>(`/projects/${id}`),
  create: (name: string, description: string) => post<Project>("/projects", { name, description }),
  members: (id: number) => request<Member[]>(`/projects/${id}/members`),
  addMember: (id: number, user_id: number, role: string) =>
    post<Member>(`/projects/${id}/add-member`, { user_id, role }),
};
