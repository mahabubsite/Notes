# Notes & To-Do List Web App

A comprehensive, production-ready notes and to-do list application built with React, TypeScript, and Firebase. Features modern design, real-time sync, offline support, and powerful productivity tools.

## Features

### 🔐 Authentication
- Email/password and Google OAuth sign-in
- Secure user registration and password reset
- Profile management with photo uploads

### 📝 Notes System
- Rich text editor with formatting (bold, italic, underline, lists)
- Auto-save functionality
- Pin important notes
- Tag-based organization
- Advanced search and filtering
- Export notes to PDF

### ✅ Task Management
- Create, edit, and organize tasks
- Drag & drop reordering
- Priority levels (low, medium, high)
- Due dates with overdue notifications
- Tag-based categorization
- Progress tracking and statistics
- Export tasks to CSV

### 🌐 Cloud & Offline
- Real-time sync with Firebase Firestore
- Offline support with localStorage fallback
- Automatic data synchronization when back online

### 🎨 Modern UI/UX
- Beautiful, responsive design
- Dark/light mode toggle
- Smooth animations and micro-interactions
- Mobile-first responsive layout
- Intuitive sidebar navigation

### 🔔 Smart Features
- Browser notifications for overdue tasks
- Auto-save for notes
- Smart sorting and filtering
- Tag-based organization system
- Export functionality (PDF/CSV)

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Storage)
- **State Management**: React Context + useReducer
- **Drag & Drop**: React DnD
- **Date Handling**: date-fns
- **Export**: jsPDF, html2canvas
- **Build Tool**: Vite

## Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)

2. Enable the following services:
   - **Authentication** (Email/Password and Google providers)
   - **Firestore Database**
   - **Storage** (for profile images)

3. Get your Firebase config from Project Settings > General > Your apps

4. Replace the config in `src/lib/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

5. Set up Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /notes/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    match /tasks/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
```

6. Set up Storage security rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /profile-images/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Configure Firebase (see setup above)
4. Start development server: `npm run dev`
5. Build for production: `npm run build`

## Key Features Explained

### Real-time Sync
All data is automatically synchronized with Firebase Firestore, providing real-time updates across devices.

### Offline Support
The app works offline using localStorage as a fallback. Data is automatically synced when the connection is restored.

### Rich Text Editor
Notes support rich text formatting with toolbar controls for bold, italic, underline, and bullet lists.

### Task Management
Tasks can be organized with priorities, due dates, tags, and drag-and-drop reordering.

### Export Functionality
- Notes can be exported as PDF documents
- Tasks can be exported as CSV files for external use

### Responsive Design
The app is fully responsive and works seamlessly on desktop, tablet, and mobile devices.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.