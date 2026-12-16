import "./globals.css";
export const metadata = {
  title: "your pfp has aura or not?",
  description: "drop your x handle to know your rizz score.",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
};
export default function RootLayout({ children }) {
  return (<html lang="en"><body>{children}</body></html>);
}
