"use client";

import { CtaBand, type CtaAction } from "@/components/sections/CtaBand";

export function ContentCta({
  heading,
  text,
  primary,
  location,
}: {
  heading: string;
  text: string;
  primary: "demo" | "contact";
  location: "specialty_page" | "article";
}) {
  const demo = { href: "/demo", label: "Vyzkoušet demo", signedInLabel: "Můj přehled" };
  const contact: CtaAction =
    primary === "demo"
      ? { href: "/kontakt", label: "Domluvit ukázku" }
      : { href: "/kontakt", label: "Napsat nám" };

  return (
    <CtaBand
      heading={heading}
      text={text}
      primary={primary === "demo" ? demo : contact}
      secondary={primary === "demo" ? contact : demo}
      location={location}
    />
  );
}
