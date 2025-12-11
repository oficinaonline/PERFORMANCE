export interface Task {
  id: string;
  name: string;
  isCompleted: boolean;
  createdAt: number;
}

export type FilterType = 'all' | 'pending' | 'completed';

export type ViewType = 'list' | 'add';