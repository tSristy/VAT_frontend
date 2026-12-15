"use client";

import { usePathname } from "next/navigation";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import { ToastProvider } from "../components/ui/Toast";
import "./globals.css";

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isLoggedIn = pathname !== "/";

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Preconnect to Google Font CDNs for lightning fast asset handshakes */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,300;1,400;1,500;1,700;1,900&display=swap" 
          rel="stylesheet" 
        />
      </head>

      <body className="min-h-full bg-slate-50 text-slate-900 overflow-hidden">
        <ToastProvider>
        {isLoggedIn ? (
          <div className="flex h-screen w-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              <Header />
              <main className="flex-1 overflow-y-auto bg-white">
                {children}
              </main>
            </div>
          </div>
        ) : (
          <>{children}</>
        )}
        </ToastProvider>
      </body>
    </html>
  );
}