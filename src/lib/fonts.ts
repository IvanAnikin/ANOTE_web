import { Mona_Sans } from "next/font/google";

// One variable family for the whole site. The width axis lets display type run
// semi-expanded (see `.display` in globals.css) while body text stays at 100.
export const mona = Mona_Sans({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-mona",
});
