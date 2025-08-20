import React, { useState } from 'react';
import { Plus, Pin, Search, Filter, Download } from 'lucide-react';
import { Note } from '../../types';
import NoteCard from './NoteCard';
import NoteEditor from './NoteEditor';
import { exportNotesToPDF } from '../../utils/export';

interface NotesListProps {
  notes: Note[];
  onSaveNote: (note: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  searchTerm: string;
}

const NotesList: React.FC<NotesListProps> = ({ notes, onSaveNote, onDeleteNote, searchTerm }) => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'pinned'>('date');
  const [filterTags, setFilterTags] = useState<string[]>([]);

  const allTags = Array.from(new Set(notes.flatMap(note => note.tags)));

  const filteredAndSortedNotes = notes
    .filter(note => {
      const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           note.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTags = filterTags.length === 0 || 
                         filterTags.some(tag => note.tags.includes(tag));
      return matchesSearch && matchesTags;
    })
    .sort((a, b) => {
      if (sortBy === 'pinned') {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

  const handleNewNote = () => {
    setSelectedNote(null);
    setIsEditorOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setSelectedNote(note);
    setIsEditorOpen(true);
  };

  const handleSaveNote = (noteData: Partial<Note>) => {
    onSaveNote(noteData);
    setIsEditorOpen(false);
  };

  const handleExportPDF = () => {
    exportNotesToPDF(filteredAndSortedNotes);
  };

  return (
    <div className="flex-1 p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="date">Sort by Date</option>
            <option value="title">Sort by Title</option>
            <option value="pinned">Sort by Pinned</option>
          </select>

          {allTags.length > 0 && (
            <select
              value={filterTags}
              onChange={(e) => setFilterTags(Array.from(e.target.selectedOptions, option => option.value))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          
          <button
            onClick={handleNewNote}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedNotes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onClick={() => handleEditNote(note)}
            onDelete={() => onDeleteNote(note.id)}
          />
        ))}
      </div>

      {filteredAndSortedNotes.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 dark:text-gray-600 mb-4">
            <Search className="w-16 h-16 mx-auto mb-4" />
            <p className="text-xl">No notes found</p>
            <p className="text-sm">Create your first note to get started!</p>
          </div>
        </div>
      )}

      <NoteEditor
        note={selectedNote}
        onSave={handleSaveNote}
        onClose={() => setIsEditorOpen(false)}
        isOpen={isEditorOpen}
      />
    </div>
  );
};

export default NotesList;