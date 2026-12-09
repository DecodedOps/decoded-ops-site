// Shape of a blog index item as served by the hub (or data/blog-index.json).
// Every field except slug is optional because the two sources differ.
export interface BlogItem {
  slug: string
  title?: string
  excerpt?: string
  html?: string
  status?: string
  category?: string
  cluster?: string
  primary?: string
  date?: string
  publishedDate?: string
  targetDate?: string
  wordCount?: number
  featuredImage?: string
  images?: unknown
  seo?: { title?: string; description?: string; [key: string]: unknown }
  [key: string]: unknown
}
