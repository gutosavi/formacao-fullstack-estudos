import type { TaskStatus } from "../types/task";

export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string }
> = {
  TODO: { label: "Pendente", color: "text-yellow-800" },
  IN_PROGRESS: { label: "Em progresso", color: "text-blue-800" },
  DONE: { label: "Concluído", color: "text-green-800" },
};

export const PRIORITY_CONFIG: Record<
  "LOW" | "MID" | "HIGH",
  { label: string; color: string }
> = {
  LOW: { label: "Baixa", color: "text-green-800" },
  MID: { label: "Média", color: "text-yellow-800" },
  HIGH: { label: "Alta", color: "text-red-800" },
};

export const STATUS_ORDER: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];
