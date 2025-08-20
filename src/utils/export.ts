import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Note, Task } from '../types';

export const exportNotesToPDF = async (notes: Note[]) => {
  const pdf = new jsPDF();
  let yPosition = 20;

  pdf.setFontSize(18);
  pdf.text('My Notes', 20, yPosition);
  yPosition += 20;

  for (const note of notes) {
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.text(note.title, 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    const content = note.content.substring(0, 500);
    const lines = pdf.splitTextToSize(content, 170);
    pdf.text(lines, 20, yPosition);
    yPosition += lines.length * 5 + 10;
  }

  pdf.save('notes.pdf');
};

export const exportTasksToCSV = (tasks: Task[]) => {
  const headers = ['Title', 'Description', 'Completed', 'Priority', 'Due Date', 'Tags'];
  const csvContent = [
    headers.join(','),
    ...tasks.map(task => [
      `"${task.title}"`,
      `"${task.description || ''}"`,
      task.completed ? 'Yes' : 'No',
      task.priority,
      task.dueDate ? task.dueDate.toLocaleDateString() : '',
      `"${task.tags.join(', ')}"`
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tasks.csv';
  link.click();
  window.URL.revokeObjectURL(url);
};