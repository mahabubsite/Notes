import React, { useRef } from 'react';
import { Calendar, Tag, Edit, Trash2, AlertCircle, GripVertical } from 'lucide-react';
import { Task } from '../../types';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { useDrag, useDrop } from 'react-dnd';

interface TodoItemProps {
  task: Task;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: (completed: boolean) => void;
  moveTask: (dragIndex: number, hoverIndex: number) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ 
  task, 
  index, 
  onEdit, 
  onDelete, 
  onToggleComplete,
  moveTask 
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop({
    accept: 'task',
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: any, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveTask(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: 'task',
    item: () => {
      return { id: task.id, index };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  drag(drop(ref));

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-50 dark:bg-red-900';
      case 'medium': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900';
      case 'low': return 'border-green-500 bg-green-50 dark:bg-green-900';
      default: return 'border-gray-300 dark:border-gray-600';
    }
  };

  const getDueDateDisplay = (dueDate: Date) => {
    if (isToday(dueDate)) return 'Today';
    if (isTomorrow(dueDate)) return 'Tomorrow';
    return format(dueDate, 'MMM d, yyyy');
  };

  const isOverdue = task.dueDate && isPast(task.dueDate) && !task.completed;

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this task?')) {
      onDelete();
    }
  };

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      className={`
        bg-white dark:bg-gray-800 rounded-lg shadow-sm border-l-4 p-4 transition-all duration-200 
        ${getPriorityColor(task.priority)}
        ${isDragging ? 'opacity-50' : ''}
        ${task.completed ? 'opacity-75' : ''}
        hover:shadow-md group
      `}
    >
      <div className="flex items-center space-x-3">
        <div className="cursor-move opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>

        <input
          type="checkbox"
          checked={task.completed}
          onChange={(e) => onToggleComplete(e.target.checked)}
          className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className={`font-medium ${
                task.completed 
                  ? 'line-through text-gray-500 dark:text-gray-400' 
                  : 'text-gray-900 dark:text-white'
              }`}>
                {task.title}
                {isOverdue && (
                  <AlertCircle className="inline w-4 h-4 text-red-500 ml-2" />
                )}
              </h3>
              
              {task.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {task.description}
                </p>
              )}

              <div className="flex items-center space-x-4 mt-2">
                {task.dueDate && (
                  <div className={`flex items-center space-x-1 text-sm ${
                    isOverdue 
                      ? 'text-red-600 dark:text-red-400' 
                      : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    <Calendar className="w-4 h-4" />
                    <span>{getDueDateDisplay(task.dueDate)}</span>
                  </div>
                )}

                {task.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {task.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs flex items-center"
                      >
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                    {task.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs">
                        +{task.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 ml-4">
              <button
                onClick={onEdit}
                className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded transition-colors duration-200 opacity-0 group-hover:opacity-100"
              >
                <Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </button>
              <button
                onClick={handleDelete}
                className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors duration-200 opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoItem;