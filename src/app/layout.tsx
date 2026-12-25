import type { Metadata, Viewport } from "next";
import { APP_NAME } from "@/lib/i18n";
import "./globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${APP_NAME} — بطاقات NFC وصفحات أعمال رقمية`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "TapLink DZ: بطاقات عمل NFC ذكية، مع صفحة رقمية أنيقة لكل بطاقة — حفظ جهة الاتصال، واتساب، خريطة، وإحصائيات.",
};

export const viewport: Viewport = {
  themeColor: "#0d9488",
  width: "device-width",
  initialScale: 1,
};

/* Sets html lang/dir from the saved language cookie before the page paints. */
const langScript = `(function(){try{var m=document.cookie.match(/(?:^|; )lang=(ar|fr)/);if(m&&m[1]==="fr"){document.documentElement.lang="fr";document.documentElement.dir="ltr";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-dvh bg-[#f6f5f0] font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
