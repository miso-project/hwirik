import type { Metadata } from "next";
import { Gaegu } from "next/font/google";
import localFont from "next/font/local";
import { TIME_OF_DAY_SCRIPT } from "@/lib/time-of-day";
import "./globals.css";

const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--font-pretendard",
  // 2MB라서 첫 화면을 막지 않게 한다.
  preload: false,
});

const gaegu = Gaegu({
  weight: ["400", "700"],
  variable: "--font-gaegu",
  preload: false,
});

export const metadata: Metadata = {
  title: "휘릭",
  description: "종이비행기를 날리는 서비스",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-time은 아래 스크립트가 브라우저에서 넣으므로 서버 HTML과 다르다.
    <html lang="ko" className={`${pretendard.variable} ${gaegu.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TIME_OF_DAY_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
