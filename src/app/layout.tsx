import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Multipost — публикация в 5 источниках',
  description: 'Генерируй и публикуй посты в Telegram, VK, MAX, Dzen и VC.ru одним нажатием',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
