import "./globals.css";
export const metadata = {
  metadataBase: new URL("https://ctaurafarming.vercel.app"),
  title: "your pfp has aura or not?",
  description: "drop your x handle to know your rizz score.",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
  openGraph: {
    title: "your pfp has aura or not?",
    description: "drop your x handle. get your aura style + rizz score.",
    url: "https://ctaurafarming.vercel.app",
    siteName: "ct aura farming",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "your pfp has aura or not?",
    description: "drop your x handle. get your aura style + rizz score.",
    creator: "@FarhanOnChain",
  },
};
export default function RootLayout({ children }) {
  return (<html lang="en"><body>{children}</body></html>);
}
