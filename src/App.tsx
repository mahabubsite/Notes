import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppProvider, useApp } from './contexts/AppContext';
import AuthForm from './components/Auth/AuthForm';
import Sidebar from './components/Dashboard/Sidebar';
import Header from './components/Dashboard/Header';
import NotesList from './components/Notes/NotesList';
import TodoList from './components/Todos/TodoList';
import { getUserNotes, getUserTasks, saveNote, saveTask, deleteNote, deleteTask } from './lib/firebase';
import { syncWithLocalStorage, getOfflineData } from './utils/storage';
import { requestNotificationPermission, checkOverdueTasks } from './utils/notifications';
import { Note, Task } from './types';

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('notes');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Request notification permission
    requestNotificationPermission();

    // Setup online/offline listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (currentUser && isOnline) {
      // Setup real-time listeners for Firebase
      const unsubscribeNotes = getUserNotes(currentUser.uid, (notes) => {
        dispatch({ type: 'SET_NOTES', payload: notes });
        syncWithLocalStorage(notes, state.tasks);
      });

      const unsubscribeTasks = getUserTasks(currentUser.uid, (tasks) => {
        dispatch({ type: 'SET_TASKS', payload: tasks });
        syncWithLocalStorage(state.notes, tasks);
        checkOverdueTasks(tasks);
      });

      return () => {
        unsubscribeNotes();
        unsubscribeTasks();
      };
    } else if (currentUser && !isOnline) {
      // Load from local storage when offline
      const offlineData = getOfflineData();
      dispatch({ type: 'SET_NOTES', payload: offlineData.notes });
      dispatch({ type: 'SET_TASKS', payload: offlineData.tasks });
    }
  }, [currentUser, isOnline, dispatch]);

  const handleSaveNote = async (noteData: Partial<Note>) => {
    const note = {
      ...noteData,
      userId: currentUser!.uid,
      createdAt: noteData.createdAt || new Date(),
      updatedAt: new Date(),
    } as Note;

    try {
      if (isOnline) {
        await saveNote(note);
      } else {
        // Save to local storage when offline
        const updatedNotes = noteData.id 
          ? state.notes.map(n => n.id === noteData.id ? note : n)
          : [...state.notes, note];
        dispatch({ type: 'SET_NOTES', payload: updatedNotes });
        syncWithLocalStorage(updatedNotes, state.tasks);
      }
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      if (isOnline) {
        await deleteNote(id);
      } else {
        const updatedNotes = state.notes.filter(note => note.id !== id);
        dispatch({ type: 'SET_NOTES', payload: updatedNotes });
        syncWithLocalStorage(updatedNotes, state.tasks);
      }
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    const task = {
      ...taskData,
      userId: currentUser!.uid,
      createdAt: taskData.createdAt || new Date(),
      updatedAt: new Date(),
    } as Task;

    try {
      if (isOnline) {
        await saveTask(task);
      } else {
        const updatedTasks = taskData.id 
          ? state.tasks.map(t => t.id === taskData.id ? task : t)
          : [...state.tasks, task];
        dispatch({ type: 'SET_TASKS', payload: updatedTasks });
        syncWithLocalStorage(state.notes, updatedTasks);
      }
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      if (isOnline) {
        await deleteTask(id);
      } else {
        const updatedTasks = state.tasks.filter(task => task.id !== id);
        dispatch({ type: 'SET_TASKS', payload: updatedTasks });
        syncWithLocalStorage(state.notes, updatedTasks);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleReorderTasks = (dragIndex: number, hoverIndex: number) => {
    const dragTask = state.tasks[dragIndex];
    const newTasks = [...state.tasks];
    newTasks.splice(dragIndex, 1);
    newTasks.splice(hoverIndex, 0, dragTask);

    // Update order property
    const reorderedTasks = newTasks.map((task, index) => ({
      ...task,
      order: index
    }));

    dispatch({ type: 'SET_TASKS', payload: reorderedTasks });

    // Save to Firebase if online
    if (isOnline) {
      reorderedTasks.forEach(task => saveTask(task));
    } else {
      syncWithLocalStorage(state.notes, reorderedTasks);
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'notes': return 'Notes';
      case 'todos': return 'To-Do List';
      case 'profile': return 'Profile';
      case 'settings': return 'Settings';
      default: return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'notes':
        return (
          <NotesList
            notes={state.notes}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
            searchTerm={state.searchTerm}
          />
        );
      case 'todos':
        return (
          <TodoList
            tasks={state.tasks}
            onSaveTask={handleSaveTask}
            onDeleteTask={handleDeleteTask}
            onReorderTasks={handleReorderTasks}
            searchTerm={state.searchTerm}
          />
        );
      case 'profile':
        return (
          <div className="flex-1 p-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-semibold mb-4">Profile Settings</h2>
              <div className="flex items-center space-x-4">
                <img
                  src={currentUser?.photoURL || `https://ui-avatars.com/api/?name=${currentUser?.displayName || 'User'}&background=6366f1&color=fff`}
                  alt="Profile"
                  className="w-16 h-16 rounded-full"
                />
                <div>
                  <h3 className="text-lg font-medium">{currentUser?.displayName || 'User'}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{currentUser?.email}</p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="flex-1 p-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-semibold mb-4">Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Dark Mode</span>
                  <button
                    onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
                    className={`w-12 h-6 rounded-full ${
                      state.settings.darkMode ? 'bg-blue-600' : 'bg-gray-300'
                    } relative transition-colors duration-200`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                        state.settings.darkMode ? 'transform translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span>Notifications</span>
                  <span className={`px-2 py-1 rounded text-sm ${
                    isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          searchTerm={state.searchTerm}
          onSearchChange={(term) => dispatch({ type: 'SET_SEARCH_TERM', payload: term })}
          title={getTabTitle()}
        />
        
        {renderContent()}
      </div>
    </div>
  );
};

const AuthenticatedApp: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthForm 
        isLogin={isLogin} 
        onToggle={() => setIsLogin(!isLogin)} 
      />
    );
  }

  return <Dashboard />;
};

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AuthenticatedApp />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;