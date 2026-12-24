export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type TaskPriority = "LOW" | "MID" | "HIGH";

export type Participant = {
  id: string;
  name: string;
  email: string;
  pictureUrl?: string;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  participants: Participant[];
  startDate: Date;
  endDate: Date;
};
