import { Fredoka } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = {
  title: "Kitty Café Tycoon",
  description: "Monte seu café fofo e junte moedas antes do tempo acabar!",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={fredoka.className}>{children}</body>
    </html>
  );
}
