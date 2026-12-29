import "./globals.css";
import Shell from "@/components/Shell";
import { StoreProvider } from "@/lib/store";
export const metadata = {
  title: "پنل مدیریت فروشگاه اَفرا",
  description: "پنل مدیریت فروشگاه اینترنتی",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
