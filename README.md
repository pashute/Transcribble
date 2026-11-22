# Transcribble v1.0.4

[Open Transcribble v1.0.4](https://pashute.github.io/Transcribble/)

Transcribe and transliterate Ethiopic, Arabic, Syriac, Hebrew and Akkadian text. See [Features.md](Features.md) for the specification. Use GitHub Pages or a local web server (for example, `npx serve`); opening the HTML directly from disk cannot load the YAML files.

Wiktionary lookups require internet access. Wiktionary definitions are English dictionary senses, not contextual translations. Without a proxy, contextual translation and verified similar-meaning roots are unavailable and are shown as `—` when not supported by the available data. Full-text translation opens Google Translate.

The existing transcription and dictionary tests target the 1.0.3 inline interface and its old translator defaults; they have not been updated for 1.0.4.

## Manual checks

1. Select Ge'ez and **Load sample**; check the consonant-only output, the two transliteration lines, and the difference between phonetic and etymological methods. Try `ኩፋሌ` and `ነገረ`.
2. Select Arabic, Aramaic, Hebrew and Akkadian in turn and load each sample. Check vowel stripping, word links, and Akkadian `bēl` → `בעל` with Hebrew selected as the target.
3. Switch the target language, translator, interface language and theme. Check RTL mirroring and mixed-script text; reload to check saved interface language, theme and long-vowel setting.
4. Open settings and toggle doubled Arabizi vowels. Try **Copy**, full-text **Translate**, and a dictionary link; for Dillmann, Leslau and Akkadian, confirm the word is copied for pasting.
5. Try an unvocalized Arabic or Syriac word and a missing Wiktionary entry: unavailable information should show `—`. Disconnect the network and confirm lookup failures are reported.
