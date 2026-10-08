export type User = { id: number; name: string; email: string; user_role: string };
export type Project = { id: number; name: string; description: string };
export type Member = { id: number; user_id: number; project_id: number; role: string };
export type Status = "open" | "in_progress" | "blocked" | "resolved" | "closed";
export type Issue = {
  id: number; project_id: number; title: string; description: string;
  priority: "low" | "medium" | "high"; status: Status; assigned_to_id: number;
};
export type Comment = { id: number; user_id: number; text: string };
export type Activity = { id: number; performed_by_id: number; metadata_: string; timestamp: string };
export type Page<T> = { total: number; data: T[] };
