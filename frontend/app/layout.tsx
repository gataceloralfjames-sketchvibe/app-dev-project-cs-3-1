import type { ReactNode } from "react";
import "./globals.css";
import NavBar from "./components/NavBar";

export const metadata = {
  title: "TaskMate",
  description: "A simple and modern task management system",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        {children}
      </body>
    </html>
  );
}