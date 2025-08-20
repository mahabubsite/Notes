import React, { useState, useEffect, useRef } from 'react';
import { Save, X, Pin, Tag, Bold, Italic, Underline, List } from 'lucide-react';
import { Note } from '../../types';

interface NoteEditorProps {
  note: Note | null;
  onSave: (note: Partial<Note>) => void;
  onClose: () => void;
  isOpen: boolean;
}

const NoteEditor: React.FC<NoteEditorProps> = ({ note, onSave, onClose, isOpen }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [pinned, setPinned] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const autoSaveRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags);
      setPinned(note.pinned);
    } else {
      setTitle('');
      setContent('');
      setTags([]);
      setPinned(false);
    }
    setHasChanges(false);
  }, [note, isOpen]);

  useEffect(() => {
    if (hasChanges) {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
      autoSaveRef.current = setTimeout(() => {
        handleSave();
      }, 2000); // Auto-save after 2 seconds of no changes
    }

    return () => {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
    };
  }, [title, content, tags, pinned, hasChanges]);

  const handleSave = () => {
    if (title.trim() || content.trim()) {
      onSave({
        id: note?.id || Date.now().toString(),
        title: title.trim() || 'Untitled',
        content: content.trim(),
        tags,
        pinned,
        updatedAt: new Date()
      });
      setHasChanges(false);
    }
  };

  const handleClose = () => {
    if (hasChanges) {
      handleSave();
    }
    onClose();
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
      setHasChanges(true);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
    setHasChanges(true);
  };

  const formatText = (command: string) => {
    document.execCommand(command, false);
    if (contentRef.current) {
      setContent(contentRef.current.innerHTML);
      setHasChanges(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setHasChanges(true);
              }}
              className="text-xl font-semibold bg-transparent border-none focus:outline-none text-gray-900 dark:text-white flex-1"
            />
            <button
              onClick={() => {
                setPinned(!pinned);
                setHasChanges(true);
              }}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                pinned 
                  ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              <Pin className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 p-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => formatText('bold')}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => formatText('italic')}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => formatText('underline')}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            onClick={() => formatText('insertUnorderedList')}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            <List className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <div
            ref={contentRef}
            contentEditable
            className="w-full min-h-[300px] p-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            style={{ minHeight: '300px' }}
            onInput={(e) => {
              setContent(e.currentTarget.innerHTML);
              setHasChanges(true);
            }}
            dangerouslySetInnerHTML={{ __html: content }}
          />

          <div className="mt-4">
            <div className="flex items-center space-x-2 mb-2">
              <Tag className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <input
                type="text"
                placeholder="Add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTag()}
                className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <button
                onClick={addTag}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm flex items-center space-x-1"
                >
                  <span>{tag}</span>
                  <button
                    onClick={() => removeTag(tag)}
                    className="hover:text-red-600 transition-colors duration-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteEditor;