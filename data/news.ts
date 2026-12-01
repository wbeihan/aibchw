export interface Section {
  key: string;
  label: string;
}

export const sections: Section[] = [
  { key: "bbc-news", label: "BBC新闻" },
  { key: "bbc-business", label: "商业" },
  { key: "bbc-technology", label: "科技" },
  { key: "bbc-world", label: "世界" },
];

export interface FeedItem {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  summary: string;
  full: string;
}

export interface BriefItem {
  id: string;
  title: string;
  summary: string;
}
