export interface PostData {
  slug: string;
  title: string;
  author: string;
  nickname: string;
  date: string;
  content: string;
  lang: 'PL' | 'ENG';
  /** Slug of the translated version of this post, if it exists */
  translationSlug?: string;
}
