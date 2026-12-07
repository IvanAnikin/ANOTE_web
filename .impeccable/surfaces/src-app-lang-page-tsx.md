---
version: 1
slug: "src-app-lang-page-tsx"
primary_target: "src/app/[lang]/page.tsx"
related_targets: []
---

## Scope

Whole anote.cz marketing site (CS default + EN). Visitor mode: Persuade (home, pricing, report types, security, demo); Read for /obory, /clanky, FAQ and legal pages, which inherit the world quietly. Audience: Czech outpatient doctors deciding whether ANOTE can write their reports without risking patient data. Action: try the live demo (in the hero phone or /demo) or ask for access via /kontakt. Proof on hand: live demo, real app screenshots, demo video, sample transcript and report. Constraints: copy facts unchanged (headlines may be shortened), teal ring logo binding, no invented testimonials, prices or certifications; h1 and lead must paint without opacity 0 (LCP).

Memorable moment: the headline types itself in like live speech-to-text, and one teal ribbon drawn by the scroll leads from "Nahrávejte" to the finished report; the Lokálně / Cloud switch reroutes it to show exactly where the audio goes.

## Direction contract

THESIS: The page performs the product: headlines type in like live transcription and a single teal ribbon, drawn by the scroll, carries the visitor from the spoken conversation to the finished report. It refuses the category's split hero with a badge row, three equal icon cards and a zig-zag feature list.

OWN-WORLD: Airy near-white ground with soft aurora fields of mint, aqua and lilac; near-black ink for type and for deep rounded story cards; ANOTE teal leading a teal → aqua → periwinkle spectrum used only for the ribbon, freshly typed letters and the arrow knob on pill buttons. Mona Sans semi-expanded at medium weight for display, normal width for text. Black pill buttons with a round gradient knob, floating white UI chips tilted a degree or two with long soft shadows, two counter-moving marquee rows, and a black footer closing on a giant ANOTE wordmark.

STORY: A doctor understands in one line that talking to the patient produces the report, believes it because the working demo phone and real app screens sit in the hero and the ribbon shows where audio goes in local versus cloud mode, and acts: records a test in the hero phone, opens /demo, or asks for access.

FIRST VIEWPORT: Floating glass pill nav (ring logo + ANOTE, links, language toggle, black pill "Vyzkoušet demo"). Centred two-line headline at about 6rem desktop, "Lékařské zprávy / automaticky.", typing in with a teal caret; one-line lead; black pill "Vyzkoušet zdarma" plus white pill "Podívejte se, jak to funguje". Rising from the fold, a fanned arc of five phones: the centre one is the live recording demo with a working record button, the four around it are the real app screenshots.

FORM: Rolled direction candidate 3 (hospital wayfinding: one signed route from conversation to report, state read by route colour), position 3 of the ordered list, seed:662c55d0aa785789. The user then rejected the cautious hand and set the craft and energy bar with skrol.io: "Je to takové moc opatrné, vůbec bych se nebál udělat to fakt silnější. Líbí se mi třeba jak je udělané skrol.io. Udělej to nějak podobně." The built world fuses the two: the wayfinding route becomes the scroll-drawn ribbon, skrol.io supplies the energy (typed display headlines, pill controls, aurora ground, dark story cards with tilted chips); never its copy or assets.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Calculator section ("Kolik času teď strávíte psaním zpráv") uses only the visitor's own numbers; brother to confirm he wants it.
- Hosting of the preview (homelab subdomain) is separate from the build.
