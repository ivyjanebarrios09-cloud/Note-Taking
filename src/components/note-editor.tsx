"use client";

import { useState, useEffect, useTransition } from "react";
import { useForm, useFormState } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { suggestTagsAction } from "@/app/actions";
import { Sparkles, Trash2, X, Pilcrow, CaseSensitive, Loader2 } from "lucide-react";
import type { Note } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NoteEditorProps {
  note: Note | undefined | null;
  onUpdateNote: (note: Partial<Note> & { id: string }) => void;
  onDeleteNote: (id:string) => void;
}

const fontFamilies = [
  { name: "Sans Serif", value: "font-body" },
  { name: "Serif", value: "font-serif" },
  { name: "Monospace", value: "font-mono" },
];

const fontSizes = [
    { name: "Small", value: 14 },
    { name: "Medium", value: 16 },
    { name: "Large", value: 18 },
];

export function NoteEditor({ note, onUpdateNote, onDeleteNote }: NoteEditorProps) {
  const [tags, setTags] = useState(note?.tags || []);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [isSuggesting, startSuggestionTransition] = useTransition();
  const { toast } = useToast();

  const { register, watch, setValue, getValues } = useForm({
    defaultValues: {
      title: note?.title || "",
      content: note?.content || "",
      fontFamily: note?.fontFamily || 'font-body',
      fontSize: note?.fontSize || 16,
    },
  });

  const titleValue = watch("title");
  const contentValue = watch("content");
  const fontFamilyValue = watch("fontFamily");
  const fontSizeValue = watch("fontSize");

  useEffect(() => {
    if (note) {
      setValue("title", note.title);
      setValue("content", note.content);
      setValue("fontFamily", note.fontFamily || 'font-body');
      setValue("fontSize", note.fontSize || 16);
      setTags(note.tags);
    }
  }, [note, setValue]);

  useEffect(() => {
    if (!note) return;
    const handler = setTimeout(() => {
      const currentValues = getValues();
      if (currentValues.title !== note.title || currentValues.content !== note.content) {
        onUpdateNote({ id: note.id, title: currentValues.title, content: currentValues.content });
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [titleValue, contentValue, note, onUpdateNote, getValues]);
  
  useEffect(() => {
    if (!note) return;
     if (fontFamilyValue !== note.fontFamily) {
        onUpdateNote({ id: note.id, fontFamily: fontFamilyValue });
     }
  }, [fontFamilyValue, note, onUpdateNote]);

  useEffect(() => {
    if (!note) return;
     if (fontSizeValue !== note.fontSize) {
        onUpdateNote({ id: note.id, fontSize: fontSizeValue });
     }
  }, [fontSizeValue, note, onUpdateNote]);

  const handleSuggestTags = () => {
    if (!note) return;
    const formData = new FormData();
    formData.append("noteContent", getValues("content"));

    startSuggestionTransition(async () => {
      const { tags: newTags, error } = await suggestTagsAction(formData);
      if (error) {
        toast({ title: "Suggestion Error", description: error, variant: "destructive" });
      } else if (newTags.length > 0) {
        setSuggestedTags(newTags);
      } else {
        toast({ title: "No new tags suggested."});
      }
    });
  };

  const addTag = (tag: string) => {
    if (note && !tags.includes(tag)) {
      const newTags = [...tags, tag];
      setTags(newTags);
      onUpdateNote({ id: note.id, tags: newTags });
    }
  };

  const removeTag = (tagToRemove: string) => {
    if (note) {
      const newTags = tags.filter(tag => tag !== tagToRemove);
      setTags(newTags);
      onUpdateNote({ id: note.id, tags: newTags });
    }
  };

  if (!note) {
    return (
      <div className="flex items-center justify-center h-full bg-background text-muted-foreground">
        <div className="text-center">
            <h3 className="text-lg font-semibold">Select a note to view</h3>
            <p>Or create a new note in your selected folder.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="p-4 border-b flex items-center justify-between gap-2 flex-wrap">
         <div className="flex items-center gap-2">
            <Select value={fontFamilyValue} onValueChange={(v) => setValue('fontFamily', v)}>
                <SelectTrigger className="w-[120px] h-9">
                    <Pilcrow className="h-4 w-4" />
                    <SelectValue placeholder="Font" />
                </SelectTrigger>
                <SelectContent>
                    {fontFamilies.map(f => <SelectItem key={f.value} value={f.value}>{f.name}</SelectItem>)}
                </SelectContent>
            </Select>
            <Select value={String(fontSizeValue)} onValueChange={(v) => setValue('fontSize', Number(v))}>
                <SelectTrigger className="w-[120px] h-9">
                     <CaseSensitive className="h-4 w-4" />
                    <SelectValue placeholder="Size" />
                </SelectTrigger>
                <SelectContent>
                    {fontSizes.map(s => <SelectItem key={s.value} value={String(s.value)}>{s.name}</SelectItem>)}
                </SelectContent>
            </Select>
         </div>
         <div className="flex items-center gap-2">
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" onClick={handleSuggestTags} disabled={isSuggesting}>
                        {isSuggesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Suggest Tags
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto">
                   <div className="space-y-2">
                     <p className="font-medium text-sm">Suggested Tags</p>
                     <div className="flex flex-wrap gap-2">
                        {suggestedTags.length > 0 ? suggestedTags.map(tag => (
                            <Button key={tag} size="sm" variant="outline" onClick={() => addTag(tag)}>{tag}</Button>
                        )) : <p className="text-sm text-muted-foreground">No new tags to suggest.</p>}
                     </div>
                   </div>
                </PopoverContent>
            </Popover>
            <Button variant="destructive-outline" size="sm" onClick={() => onDeleteNote(note.id)}>
                <Trash2 className="mr-2 h-4 w-4"/> Delete Note
            </Button>
         </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        <Input
          {...register("title")}
          placeholder="Note Title"
          className={cn("text-2xl font-bold font-headline border-none shadow-none focus-visible:ring-0 p-0 mb-4 h-auto", fontFamilyValue)}
          style={{ fontSize: `${fontSizeValue * 1.5}px` }}
        />
        <Textarea
          {...register("content")}
          placeholder="Start writing..."
          className={cn("border-none shadow-none focus-visible:ring-0 p-0 resize-none h-full min-h-[calc(100vh-300px)]", fontFamilyValue)}
          style={{ fontSize: `${fontSizeValue}px` }}
        />
      </div>
      <div className="p-4 border-t">
         <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium">Tags:</span>
            {tags.map(tag => (
                <Badge key={tag} variant="secondary" className="pl-2 pr-1">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="ml-1 rounded-full hover:bg-muted-foreground/20 p-0.5">
                        <X size={12}/>
                    </button>
                </Badge>
            ))}
         </div>
      </div>
    </div>
  );
}
// Add destructive-outline variant to button
import { cva } from "class-variance-authority";
const originalButtonVariants = require("@/components/ui/button").buttonVariants;
const extendedButtonVariants = cva(originalButtonVariants.base, {
  ...originalButtonVariants.config,
  variants: {
    ...originalButtonVariants.config.variants,
    variant: {
      ...originalButtonVariants.config.variants.variant,
      "destructive-outline": "border border-destructive text-destructive bg-transparent hover:bg-destructive/10",
    }
  }
});
Button.variants = extendedButtonVariants;

