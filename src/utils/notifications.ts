export const requestNotificationPermission = async () => {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

export const showNotification = (title: string, body: string, icon?: string) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: icon || '/favicon.ico'
    });
  }
};

export const checkOverdueTasks = (tasks: any[]) => {
  const now = new Date();
  const overdueTasks = tasks.filter(task => 
    !task.completed && 
    task.dueDate && 
    new Date(task.dueDate) < now
  );

  if (overdueTasks.length > 0) {
    showNotification(
      'Overdue Tasks',
      `You have ${overdueTasks.length} overdue task(s)`
    );
  }
};