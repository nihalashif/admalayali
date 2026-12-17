import "./globals.css";

export const metadata = {
  title: "Ashif Nihal E P | Performance Marketer",
  description:
    "Ashif Nihal E P is a results-driven Performance Marketer specializing in Meta Ads, Google Ads, Shopify and WordPress, focused on ROI and measurable growth.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
