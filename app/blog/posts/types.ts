export type PostImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type PostSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  quote?: string;
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
  image?: PostImage;
};

export type Post = {
  slug: string;
  title: string;
  description: string;
  author: string;
  published: string;
  updated: string;
  category: string;
  primaryKeyword: string;
  tags: string[];
  cover: PostImage;
  intro: string;
  answer: string;
  example: [string, string];
  sections: PostSection[];
  faq: [string, string][];
  cta?: { heading: string; body: string; label?: string; href?: string };
  pricesChecked?: string;
};

export type PostCard = {
  slug: string;
  title: string;
  description: string;
  author: string;
  published: string;
  updated: string;
  category: string;
  primaryKeyword: string;
  tags: string[];
  cover: PostImage;
  readingMinutes: number;
};
