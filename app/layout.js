import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";

export const metadata = {
  title: "StartupHub — Discover Next-Gen Startups & Investors",
  description: "A Product Hunt-style discovery platform for early-stage startups, visionary founders, and angel investors."
};

export default function RootLayout({ children }) {
  return (
    /* 1. Added suppressHydrationWarning here */
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Tailwind CDN: loads all Tailwind classes instantly with zero bundler errors */}
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      {/* 2. Added suppressHydrationWarning here */}
      <body 
        suppressHydrationWarning 
        className="flex min-h-screen flex-col bg-[#090d16] text-slate-100 antialiased selection:bg-indigo-500 selection:text-white"
      >
        <AppProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Chatbot />
        </AppProvider>
      </body>
    </html>
  );
}