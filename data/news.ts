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
  time: string;
  text: string;
}

export const briefItems: BriefItem[] = [
  { id: "b1", time: "10:05", text: "今日天气晴，适宜户外观察活动。" },
  { id: "b2", time: "09:38", text: "观鸟地图访问量较上周增长两成。" },
  { id: "b3", time: "09:02", text: "新版数据看板进入试运行阶段。" },
  { id: "b4", time: "08:16", text: "校园绿道养护作业今日开始。" },
];
