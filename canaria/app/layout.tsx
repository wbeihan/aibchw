import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "金丝雀新闻看板",
  description: "以金丝雀为主题的轻量新闻看板",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
