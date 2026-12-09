import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Caveat_Brush } from "next/font/google";
import SiteHeader from "@/components/site-header";
import "./globals.css";

// Barlow for the text, its condensed cut for the headings (gym signage),
// and a felt-tip hand for the grades written on the route tags. It keeps lowercase:
// 6a is a route grade, 6A a boulder grade.
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const marker = Caveat_Brush({
  variable: "--font-caveat-brush",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Climb Log",
    template: "%s | Climb Log",
  },
  description:
    "See the routes currently set at your climbing gym and log your ascents.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${barlowCondensed.variable} ${marker.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans text-[1.0625rem] leading-relaxed">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-10 pb-16">{children}</main>
        <footer className="border-t border-border">
          <p className="mx-auto max-w-3xl px-5 py-6 text-sm text-muted">
            Climb Log keeps track of what is set on the walls of indoor gyms, and of who has
            climbed it.
          </p>
        </footer>
      </body>
    </html>
  );
}
