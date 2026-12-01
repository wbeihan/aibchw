export type NewsCategory = "要闻" | "科技" | "生态" | "文化";

export interface NewsItem {
  id: string;
  category: NewsCategory;
  title: string;
  summary: string;
  source: string;
  time: string;
  featured?: boolean;
}

export interface BriefItem {
  id: string;
  time: string;
  text: string;
}

export const newsItems: NewsItem[] = [
  {
    id: "n1",
    category: "生态",
    title: "城市观鸟地图更新，金丝雀被纳入校园生态指示物种",
    summary: "新一轮城市鸟类调查完成，金丝雀出现频率首次进入校园生态环境评估指标，为后续绿化改造提供参考。",
    source: "生态观察日报",
    time: "09:42",
    featured: true,
  },
  {
    id: "n2",
    category: "要闻",
    title: "校区新建工程进入月度调度阶段",
    summary: "各标段进度与下周计划完成汇总，重点节点安排专人跟进。",
    source: "基建简报",
    time: "09:15",
  },
  {
    id: "n3",
    category: "科技",
    title: "轻量静态站点方案持续升温",
    summary: "静态导出凭借部署简单、加载迅速，重新成为内容型看板的常见选择。",
    source: "技术周报",
    time: "08:50",
  },
  {
    id: "n4",
    category: "文化",
    title: "旧物展里的机械打字机与早期通信记忆",
    summary: "一批上世纪通信器材公开展出，观众可现场体验机械打字机的敲击手感。",
    source: "城市文化台",
    time: "08:20",
  },
  {
    id: "n5",
    category: "生态",
    title: "候鸟迁徙季临近，多处湿地完成巡护布点",
    summary: "志愿者团队完成巡护路线培训，重点监测区域已设置观察记录点。",
    source: "生态观察日报",
    time: "07:55",
  },
  {
    id: "n6",
    category: "要闻",
    title: "本周校园公共服务窗口调整通知",
    summary: "部分窗口办理时间微调，具体安排以现场公告为准。",
    source: "校园通知",
    time: "07:30",
  },
];

export const briefItems: BriefItem[] = [
  { id: "b1", time: "10:05", text: "今日天气晴，适宜户外观察活动。" },
  { id: "b2", time: "09:38", text: "观鸟地图访问量较上周增长两成。" },
  { id: "b3", time: "09:02", text: "新版数据看板进入试运行阶段。" },
  { id: "b4", time: "08:16", text: "校园绿道养护作业今日开始。" },
];
