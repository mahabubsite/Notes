import React from 'react';
import { Pin, Tag, Trash2, MoreVertical } from 'lucide-react';
import { Note } from '../../types';
import { format } from 'date-fns';

interface NoteCardProps {
  note: Note;
  onClick: () => void;
  onDelete: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, onClick, onDelete }) => {
  const stripHtml = (html: string) => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || div.innerText || '';
  };

  const getPreviewContent = (content: string) => {
    const plainText = stripHtml(content);
    return plainText.length > 150 ? plainText.substring(0, 150) + '...' : plainText;
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this note?')) {
      onDelete();
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer border border-gray-200 dark:border-gray-700 group"
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate flex-1">
            {note.title}
          </h3>
          <div className="flex items-center space-x-2 ml-2">
            {note.pinned && (
              <Pin className="w-4 h-4 text-yellow-500 fill-current" />
            )}
            <button
              onClick={handleDelete}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-all duration-200"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
        </div>

        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-3">
          {getPreviewContent(note.content)}
        </p>

        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {note.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs flex items-center"
              >
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </span>
            ))}
            {note.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">
                +{note.tags.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 dark:text-gray-400">
          Updated {format(new Date(note.updatedAt), 'MMM d, yyyy')}
        </div>
      </div>
    </div>
  );
};

export default NoteCard;