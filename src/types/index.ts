export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  pinned: boolean;
  tags: string[];
  userId: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  userId: string;
  order: number;
}

export interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
}