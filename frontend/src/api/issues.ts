import { post, request } from "./client";
import type { Activity, Comment, Issue, Page, Status } from "../types";

export const issuesApi = {
  list: (params: URLSearchParams) => request<Page<Issue>>("/issues?" + params),
  get: (id: number) => request<Issue>(`/issues/${id}`),
  create: (projectId: number, data: { title: string; description: string; priority: string; assigned_to: number }) =>
    post<Issue>(`/projects/${projectId}/issues/`, data),
  changeStatus: (id: number, status: Status) =>
    request<Issue>(`/issues/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  remove: (id: number) => request(`/issues/${id}`, { method: "DELETE" }),
  comments: (id: number) => request<Comment[]>(`/issues/${id}/comments`),
  comment: (id: number, text: string) => post<Comment>(`/issues/${id}/comments`, { text }),
  activity: (id: number) => request<Activity[]>(`/issues/${id}/activity/`),
};
