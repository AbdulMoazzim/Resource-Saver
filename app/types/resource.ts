export type Category =
  | "ARTICLE"
  | "VIDEO"
  | "COURSE"
  | "BOOK"
  | "PODCAST"
  | "TOOL"
  | "DOCUMENTATION"
  | "TUTORIAL"
  | "OTHER";

export interface Resource {
  id: number;
  title: string;
  description: string;
  thumbnail_url: string | null;
  category: Category;
  expected_date: Date | null;
  created_at: Date;
  userId: string;
}
