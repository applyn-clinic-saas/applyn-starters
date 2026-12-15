export const metadata = { title: "Next.js on Applyn Cloud" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui", margin: "4rem auto", maxWidth: 640 }}>{children}</body>
    </html>
  );
}
