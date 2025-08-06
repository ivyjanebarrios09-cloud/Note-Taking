export interface Note {
  id: string;
  folderId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  fontFamily?: string;
  fontSize?: number;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: string;
}
