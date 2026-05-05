import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "InstaLead Pro — Find Small Business Clients",
  description: "Scrape Instagram to find small businesses without websites and pitch them your web development services.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header style={{
          background: '#0d9488',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgb(0 0 0 / 0.15)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.5rem' }}>📍</span>
            <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '1.2rem', letterSpacing: '-0.02em' }}>
              InstaLead <span style={{ color: '#99f6e4', fontWeight: '400' }}>Pro</span>
            </span>
          </div>
          <span style={{ color: '#ccfbf1', fontSize: '0.85rem' }}>Find clients · Export contacts · Close deals</span>
        </header>
        {children}
      </body>
    </html>
  );
}
