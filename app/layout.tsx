import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MALIM Virtual Internship Program",
  description:
    "A 90-day virtual internship for Malaysian university students. Research DOSM data. Build Malaysia's AI knowledge base. Leave something that lasts.",
  openGraph: {
    title: "MALIM Virtual Internship Program",
    description:
      "A 90-day virtual internship for Malaysian university students. Research government data. Contribute to Malaysia's AI knowledge base.",
    url: "https://virtual-internship.malim.my",
    siteName: "MALIM Internship",
    images: [
      {
        url: "https://virtual-internship.malim.my/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MALIM Virtual Internship Program",
    description: "Build Malaysia's AI knowledge base. 90-day virtual internship.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
