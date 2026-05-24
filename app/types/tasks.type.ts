export type Tasks = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  title: string;
  description: string | null;
  date: Date;
  recurrent: boolean;
  score: number | null;
  user: { name: string };
};

export type CreateTaskDTO = {
  title: string;
  description: string | null | undefined;
  date: Date;
  recurrent: boolean;
  score: number | null | undefined;
};

export type manyTasks = Tasks[];
