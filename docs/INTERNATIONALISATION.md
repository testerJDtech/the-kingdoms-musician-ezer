# Internationalisation

## Implementation (prototype)
- Typed message catalogue: `src/i18n/locales/en.ts` is the source; `MessageKey` is derived from it, so missing English keys fail typecheck.
- `es.ts` is a **provisional demonstration language** (partial; `toolkit` and `workspace` intentionally untranslated). Missing keys fall back to English and are listed in Settings (“Untranslated interface keys”).
- **Pseudo-locale** (`pseudo`) expands strings ~40% with accents to test layout. Available in Settings and `/design-review`.
- Dates via `Intl.DateTimeFormat` with the locale’s Intl tag.

## Separate language preferences
Interface language · song lyric language · educational content language · scripture language + translation. They are independent (e.g. English UI with Spanish lyrics).

## Lyrics
Each line holds per-language lyrics with **their own beat anchors**, so chords sit over the correct syllable in each language. Where a translation is missing, the line falls back to English and a notice says so. Chords never depend on lyric language.

## Scripture
References are translation-independent; the selected translation (default English + NIV) determines which licensed text will be shown once integrated. No scripture text in Phase 1.

## Workflow (Phase 2+)
Translator drafts → reviewer (musical editor for lyrics singability, spiritual author for studies) approves → published per language. Status per item in Admin → Translations. RTL is supported structurally (`dir` per locale) but untested.

## Launch languages
English confirmed. Additional languages to be decided; Spanish is a placeholder to prove the architecture, not an approved launch language.
