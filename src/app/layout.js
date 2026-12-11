import "./globals.css";
import NavbarWrapper from "@/components/NavbarWrapper";
import GlowCursorWrapper from "@/components/GlowCursorWrapper";
import NoticePopup from "@/components/NoticePopup";

export const metadata = {
  title: {
    default:
      "Programmers Lab Pakistan — Mobile App, Web Development & AI Services",
    template: "%s | Programmers Lab Pakistan",
  },
  description:
    "Top-rated software house in Pakistan delivering custom Mobile App Development (iOS & Android), Next.js Web Solutions, AI Automation & Chatbots, and results-driven Digital Marketing.",
  keywords: [
    "software house in Pakistan",
    "mobile app development Pakistan",
    "iOS and Android app developers Pakistan",
    "web development company Pakistan",
    "custom web solutions Next.js Pakistan",
    "AI services Pakistan",
    "AI automation and chatbots Pakistan",
    "digital marketing agency Pakistan",
    "Programmers Lab",
    "Islamabad software house",
    "Rawalpindi software house",
  ],
  icons: {
    icon: [
      { url: '/pl favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/pl favicon.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: { url: '/pl favicon.png', type: 'image/png' },
    shortcut: '/pl favicon.png',
  },
  openGraph: {
    title:
      "Programmers Lab Pakistan — Mobile App, Web Solutions & AI Services",
    description:
      "Leading Pakistani software company engineering high-performance Mobile Apps, SEO-ready Web Platforms, Autonomous AI Agents, and Digital Marketing growth.",
    type: "website",
    locale: "en_PK",
    siteName: "Programmers Lab",
    images: [{ url: '/Programmers Lab.png' }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Programmers Lab Pakistan — Mobile App, Web & AI Solutions",
    description:
      "Custom Mobile App Development, Web Solutions, AI Automation, and Digital Marketing engineered in Pakistan for local and global brands.",
    images: ['/Programmers Lab.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  // Only load Facebook Pixel in production (not on localhost)
  const isProduction = process.env.NODE_ENV === 'production';
  
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <head>
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        {isProduction && (
          <>
            {/* Meta Pixel Code - Only loads in production */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '3651539908446644');
                  fbq('track', 'PageView');
                `,
              }}
            />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: 'none' }}
                src="https://www.facebook.com/tr?id=3651539908446644&ev=PageView&noscript=1"
                alt=""
              />
            </noscript>
            {/* End Meta Pixel Code */}
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col bg-[#050507] text-white">
        <GlowCursorWrapper />
        <NavbarWrapper />
        <NoticePopup />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
