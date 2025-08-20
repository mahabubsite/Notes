import { Note, Task } from '../types';

// Local storage fallback for offline support
export const saveToLocalStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

export const getFromLocalStorage = (key: string) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return null;
  }
};

export const syncWithLocalStorage = (notes: Note[], tasks: Task[]) => {
  saveToLocalStorage('notes', notes);
  saveToLocalStorage('tasks', tasks);
};

export const getOfflineData = () => {
  return {
    notes: getFromLocalStorage('notes') || [],
    tasks: getFromLocalStorage('tasks') || []
  };
};