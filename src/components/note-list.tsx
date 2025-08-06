
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FilePlus, Search } from "lucide-react";
import type { Note } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from 'date-fns';

interface NoteListProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  sidebarTrigger: React.ReactNode;
}

function NoteTime({ date }: { date: string }) {
    const [timeAgo, setTimeAgo] = useState('');

    useEffect(() => {
        setTimeAgo(formatDistanceToNow(new Date(date), { addSuffix: true }));
    }, [date]);

    return <>{timeAgo}</>;
}

export function NoteList({ notes, selectedNoteId, onSelectNote, onCreateNote, searchTerm, setSearchTerm, sidebarTrigger }: NoteListProps) {
  return (
    <div className="flex flex-col h-full bg-card">
      <div className="p-4 border-b flex justify-between items-center gap-4">
        <div className="md:hidden">
            {sidebarTrigger}
        </div>
        <h2 className="text-xl font-headline font-semibold hidden md:block">Notes</h2>
        <Button onClick={onCreateNote} size="sm" className="ml-auto">
          <FilePlus className="mr-2 h-4 w-4" /> New Note
        </Button>
      </div>
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {notes.length > 0 ? (
            notes.map(note => (
              <Card
                key={note.id}
                onClick={() => onSelectNote(note.id)}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-secondary/50",
                  selectedNoteId === note.id ? "bg-secondary" : "bg-transparent"
                )}
              >
                <CardHeader className="p-4">
                  <CardTitle className="text-base font-headline truncate">{note.title}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    <NoteTime date={note.updatedAt} />
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-2">{note.content.replace(/(\r\n|\n|\r)/gm," ")}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center p-8 text-muted-foreground">
              <p>No notes in this folder.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
