# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Czech physicians in outpatient practice: GPs, internists, gastroenterologists, ultrasound and endoscopy specialists. They see 20–40 patients a day and spend one to two hours after clinic writing reports. They visit the site to decide whether ANOTE can take that writing off their hands without putting patient data at risk, and the next step is to try the in-browser demo or ask for access.

Secondary: private clinic chains and hospital department heads or IT leads who weigh GDPR and EU data residency before any pilot.

## Product Purpose

ANOTE is a mobile app (iOS and Android) that records the doctor–patient conversation, transcribes it, and drafts a structured Czech medical report for the doctor to check, edit, and copy or e-mail into any EHR. The website (anote.cz) explains this, hosts a working live demo in the browser (record or upload audio → transcript → report), and collects contact requests. Success means a visiting doctor tries the demo or leaves a contact.

## Positioning

Built for Czech medicine specifically: report structure follows Czech conventions (NO, RA, OA, FA, AA, GA, SA, Objektivní nález, Hodnocení, Návrh vyšetření / terapie…), it understands Czech drug names and abbreviations, transcription can run fully on the phone (audio never leaves the device), and text processing stays in Azure West Europe with zero retention. Generic US scribes cannot claim the Czech clinical structure or the on-device option.

## Operating Context

Doctors use the app during the visit: one tap to record, one tap to stop, report ready in roughly 5–15 seconds, then copy or e-mail into their own documentation system. No EHR integration project is needed. The website is read on desktop in the office and on phones between patients.

## Capabilities and Constraints

- Two transcription modes: local (Whisper on device, works offline) and cloud (gpt-4o-transcribe). Reports are always generated online.
- Report templates: outpatient exam, follow-up, gastroscopy, colonoscopy, ultrasound, plus automatic type detection.
- Live demo at /demo and a phone-shaped demo in the home hero use the real APIs (Next.js API routes proxying Azure Whisper and the ANOTE backend).
- Site: Next.js 16 App Router, Tailwind CSS 4, Framer Motion, CS (default) + EN; /obory (specialties) and /clanky (articles) are Czech-only. Hosted on Azure Static Web Apps; Consent Mode v2 cookie bar, GTM.
- Pricing is not announced: 7 days free, then a monthly subscription, price to be announced.
- Wording follows the brother's claim ledger: no compliance certifications, no price, no store listing claims. The doctor always checks the report.

## Brand Commitments

- Name: ANOTE (all caps in the wordmark).
- Logo/app icon: a thick teal ring ("O"), shipped in the App Store. The teal is binding; its exact shade may be refined but it stays teal.
- Copy: existing facts and claims stay. Headlines and microcopy may be shortened for design; no new claims or numbers.

## Evidence on Hand

- Real app screenshots: `public/screenshots/IMG_0299.PNG`, `IMG_0304.PNG`, `IMG_0305.PNG`, `IMG_0306.PNG` (1153×2393).
- Demo videos CS/EN, 16:9 and 9:16, with posters: `public/videos/`.
- Sample transcript and full sample report (dictionary `reportShowcase`), clearly a demonstration.
- Testimonials are placeholders (`MUDr. [Jméno]`) and are hidden; never show them as real.
- No customer logos, no certifications, no published price.

## Product Principles

- Show the report, not adjectives: the conversation-to-report transformation is the proof.
- Privacy is stated precisely: local mode keeps audio on the phone, cloud mode does not; never blur the two.
- The doctor stays in charge: every output is a draft the doctor reviews.
- Zero IT project: copy or e-mail into whatever system the practice already uses.

## Accessibility & Inclusion

WCAG 2.1 AA as the floor; respect prefers-reduced-motion (the demo video already does).
