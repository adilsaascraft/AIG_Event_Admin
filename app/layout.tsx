import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Poppins, Francois_One } from "next/font/google";
import "./globals.css";

// Fonts
const poppins = Poppins({
  variable: "--font-primary",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const francoisOne = Francois_One({
  variable: "--font-secondary",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Event Management Software",
  description: "Manage all events happening in AIG Hospitals",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} ${francoisOne.variable} antialiased`}>
          {children}
          <Toaster richColors position="bottom-right" closeButton />
      </body>
    </html>
  );
}
