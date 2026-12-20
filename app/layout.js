import "@fontsource-variable/outfit";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import "./game/atlas.css";
import Navbar from "./components/Navbar";

export const metadata = {
  title: {
    default: "Adam Fartout — Digital Transformation & AI · ENSAH",
    template: "%s — Adam Fartout",
  },
  description:
    "Adam Fartout, engineering student at ENSA Al Hoceima, Morocco. Explore AI, IoT and software projects, experience at N+ONE Datacenters and student leadership.",
  authors: [{ name: "Adam Fartout" }],
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar>{children}</Navbar>
      </body>
    </html>
  );
}
