import type { Metadata } from "next";
import "./globals.css";
import "./store-experience.css";
import "./luxury-redesign.css";
import "./dramatic-burgundy.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreProvider } from "@/components/store-provider";
import { MiniCartDrawer } from "@/components/mini-cart-drawer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Kashmir Looms — The art of Kashmir, woven into elegance", template: "%s | Kashmir Looms" },
  description: "Discover considered Kashmiri fashion, pashmina, and keepsakes shaped by the poetry of the valley.",
  openGraph: { title: "Kashmir Looms", description: "The art of Kashmir, woven into elegance.", type: "website", locale: "en_IN" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <StoreProvider><SiteHeader />{children}<SiteFooter /><MiniCartDrawer /></StoreProvider>
      </body>
    </html>
  );
}
