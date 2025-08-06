"use client";

import { useState, useMemo } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Folder, Note } from '@/lib/types';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { FolderList } from './folder-list';
import { NoteList } from './note-list';
import { NoteEditor } from './note-editor';
import { v4 as uuidv4 } from 'uuid';

const defaultFolders: Folder[] = [
  { id: '1', name: 'Getting Started', createdAt: new Date().toISOString() },
  { id: '2', name: 'Ideas', createdAt: new Date().toISOString() },
];

const defaultNotes: Note[] = [
  {
    id: '1',
    folderId: '1',
    title: 'Welcome to Offline Notes!',
    content: 'This is a simple note-taking app that works offline. You can create folders, add notes, and even get AI-powered tag suggestions. \n\nTry creating a new note or folder using the buttons in the side panels.',
    tags: ['welcome', 'guide'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fontFamily: 'font-body',
    fontSize: 16
  },
];

export function NoteTaker() {
  const [folders, setFolders] = useLocalStorage<Folder[]>('folders', defaultFolders);
  const [notes, setNotes] = useLocalStorage<Note[]>('notes', defaultNotes);

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(defaultFolders[0]?.id ?? null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(defaultNotes[0]?.id ?? null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSelectFolder = (folderId: string) => {
    setSelectedFolderId(folderId);
    const firstNoteInFolder = notes.find(n => n.folderId === folderId);
    setSelectedNoteId(firstNoteInFolder?.id ?? null);
  };

  const handleSelectNote = (noteId: string) => {
    setSelectedNoteId(noteId);
  };
  
  const createNewFolder = (name: string) => {
    const newFolder: Folder = { id: uuidv4(), name, createdAt: new Date().toISOString() };
    setFolders(prev => [...prev, newFolder]);
    handleSelectFolder(newFolder.id);
  };
  
  const deleteFolder = (folderId: string) => {
    setFolders(prev => prev.filter(f => f.id !== folderId));
    setNotes(prev => prev.filter(n => n.folderId !== folderId));
    if (selectedFolderId === folderId) {
      const firstFolderId = folders[0]?.id ?? null;
      setSelectedFolderId(firstFolderId);
      setSelectedNoteId(notes.find(n => n.folderId === firstFolderId)?.id ?? null);
    }
  };

  const createNewNote = () => {
    if (!selectedFolderId) return;
    const newNote: Note = {
      id: uuidv4(),
      folderId: selectedFolderId,
      title: 'Untitled Note',
      content: '',
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      fontFamily: 'font-body',
      fontSize: 16
    };
    setNotes(prev => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
  };
  
  const updateNote = (updatedNote: Partial<Note> & { id: string }) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === updatedNote.id ? { ...n, ...updatedNote, updatedAt: new Date().toISOString() } : n
      )
    );
  };

  const deleteNote = (noteId: string) => {
    const noteToDelete = notes.find(n => n.id === noteId);
    if (!noteToDelete) return;
    const notesInSameFolder = notes.filter(n => n.folderId === noteToDelete.folderId && n.id !== noteId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setNotes(prev => prev.filter(n => n.id !== noteId));
    if(selectedNoteId === noteId) {
      setSelectedNoteId(notesInSameFolder[0]?.id ?? null);
    }
  };

  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => note.folderId === selectedFolderId)
      .filter(note => note.title.toLowerCase().includes(searchTerm.toLowerCase()) || note.content.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, selectedFolderId, searchTerm]);

  const selectedNote = useMemo(() => notes.find(n => n.id === selectedNoteId), [notes, selectedNoteId]);

  return (
    <SidebarProvider>
      <Sidebar side="left" collapsible="offcanvas">
        <FolderList
          folders={folders}
          selectedFolderId={selectedFolderId}
          onSelectFolder={handleSelectFolder}
          onCreateFolder={createNewFolder}
          onDeleteFolder={deleteFolder}
        />
      </Sidebar>
      <SidebarInset>
        <div className="flex h-screen bg-background">
          <div className="w-full md:w-1/3 lg:w-1/4 h-full border-r flex flex-col">
             <NoteList
                notes={filteredNotes}
                selectedNoteId={selectedNoteId}
                onSelectNote={handleSelectNote}
                onCreateNote={createNewNote}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                sidebarTrigger={<SidebarTrigger />}
            />
          </div>
          <div className="flex-1 h-full">
            <NoteEditor
              key={selectedNote?.id}
              note={selectedNote}
              onUpdateNote={updateNote}
              onDeleteNote={deleteNote}
            />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
