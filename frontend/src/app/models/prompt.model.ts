export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Prompt {
  id: number;
  title: string;
  content: string;
  complexity: number;
  created_at: string;
  view_count: number;
  tags: Tag[];
}

export interface CreatePromptPayload {
  title: string;
  content: string;
  complexity: number;
  tag_ids: number[];
}
