import { Toaster } from "mochi";
import type { Metadata } from "next";
import "mochi/styles.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mochi Toast Demo",
  description: "A demo of the mochi toast library",
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
};

export default RootLayout;
