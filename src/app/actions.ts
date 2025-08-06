"use server";

import { suggestTags } from "@/ai/flows/suggest-tags";
import { z } from "zod";

const suggestTagsSchema = z.object({
  noteContent: z.string(),
});

export async function suggestTagsAction(formData: FormData) {
  try {
    const result = suggestTagsSchema.safeParse({
      noteContent: formData.get("noteContent"),
    });

    if (!result.success) {
      return { tags: [], error: "Invalid input." };
    }
    
    const { noteContent } = result.data;

    if (noteContent.trim().length < 20) {
      return { tags: [], error: "Note content is too short for suggestions." };
    }

    const { tags } = await suggestTags({ noteContent });
    return { tags, error: null };
  } catch (error) {
    console.error(error);
    return { tags: [], error: "Failed to suggest tags. Please try again." };
  }
}
