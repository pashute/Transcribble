"use strict";

const languages = {
  geez: { script: "ethiopic", heading: "Ge'ez", sample: "ዝንቱ ፡ ነገረ ፡ ኩፋሌ ፡ መዋዕለ ፡ ሕግ ፡ ወስምዕ ፡ ለግብረ ፡ ዓመታት ፡ በበሱባዔሆሙ ፡ ወበበኢዮቤልዎሙ ፡ በኵሉ ፡ ዓመታተ ፡ ዓለም ፡ በከመ ፡ ተናገሮ ፡ እግዚአብሔር ፡ ለሙሴ ፡ በደብረ ፡ ሲና ።" },
  amharic: { script: "ethiopic", heading: "Amharic", sample: "ሰላም ዓለም" },
  tigrinya: { script: "ethiopic", heading: "Tigrinya", sample: "ሰላም ዓለም" },
  aramaic: { script: "syriac", heading: "Aramaic", sample: "ܫܠܡܐ" },
  arabic: { script: "arabic", heading: "Arabic", sample: "السَّلَامُ عَلَيْكُمْ" },
  hebrew: { script: "hebrew", heading: "Hebrew", sample: "שָׁלוֹם עוֹלָם" },
  akkadian: { script: "akkadian", heading: "Akkadian", sample: "šarrum bēlum" }
};
const dictionariesByLanguage = {
  auto: ["google"], geez: ["google", "dillmann", "leslau", "wiktionary"],
  amharic: ["google", "amharicpro", "wiktionary"], tigrinya: ["google", "wiktionary"],
  aramaic: ["wiktionary", "cal"], arabic: ["google", "wiktionary"],
  hebrew: ["google", "wiktionary"], akkadian: ["akkadian", "wiktionary"]
};
const $ = id => document.getElementById(id);
const source = $("sourceLanguage"), method = $("systemMode"), target = $("targetLanguage");
const input = $("inputText"), output = $("outputText"), translator = $("dictionarySource");
let english, strings, interfaceLanguage, lookupTimer, lookupVersion = 0;
const wikiCache = new Map();

async function loadYaml(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return jsyaml.load(await response.text());
}

function valueAt(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function t(key, args = {}) {
  const value = valueAt(strings, key) ?? valueAt(english, key) ?? key;
  return String(value).replace(/\{(\w+)\}/g, (match, name) => args[name] ?? match);
}

function applyTranslations() {
  for (const element of document.querySelectorAll("[data-i18n]")) element.textContent = t(element.dataset.i18n);
  for (const element of document.querySelectorAll("[data-i18n-placeholder]")) element.placeholder = t(element.dataset.i18nPlaceholder);
  for (const element of document.querySelectorAll("[data-i18n-title]")) element.title = t(element.dataset.i18nTitle);
  for (const element of document.querySelectorAll("[data-i18n-aria-label]")) element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  for (const option of translator.options) option.textContent = t(`translators.${option.value}`);
}

async function setLanguage(lang) {
  const next = lang === "en" ? english : await loadYaml(`i18n/${lang}.yaml`);
  strings = next;
  interfaceLanguage = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = next.meta?.dir ?? english.meta.dir;
  document.documentElement.style.setProperty("--font", next.meta?.font ?? english.meta.font);
  $("uiLanguage").value = lang;
  applyTranslations();
  localStorage.setItem("uiLanguage", lang);
  render();
}

async function setTheme(name) {
  const theme = await loadYaml(`themes/${name}.yaml`);
  for (const [key, value] of Object.entries(theme.colors)) {
    document.documentElement.style.setProperty(`--${key.replace(/[A-Z]/g, c => "-" + c.toLowerCase())}`, value);
  }
  document.documentElement.style.setProperty("--radius", theme.radius);
  document.documentElement.style.setProperty("--shadow", theme.shadow);
  $("theme").value = name;
  localStorage.setItem("theme", name);
}

function reportLoadError(error) {
  console.error(error);
  $("status").textContent = strings ? t("messages.loadFailed") : "Could not load interface or theme files. Check your connection and reload.";
}

function updateTranslators() {
  translator.replaceChildren();
  for (const id of dictionariesByLanguage[source.value]) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = t(`translators.${id}`);
    translator.appendChild(option);
  }
}

function detectLanguage(word) {
  if (/[\u1200-\u1357]/u.test(word)) return "geez";
  if (/[\u0600-\u06ff]/u.test(word)) return "arabic";
  if (/[\u0700-\u074f]/u.test(word)) return "aramaic";
  if (/[\u0590-\u05ff]/u.test(word)) return "hebrew";
  if (/\p{Script=Latin}/u.test(word)) return "akkadian";
  return null;
}

function transcribeWord(word, lang) {
  if (!lang) return word;
  const script = languages[lang].script;
  const result = script === "ethiopic" ? transcribe(word, method.value)
    : script === "arabic" ? transcribeArabic(word)
    : script === "syriac" ? transcribeSyriac(word)
    : script === "hebrew" ? stripHebrewVowels(word) : transcribeAkkadian(word);
  return target.value === "en" ? romanConsonants(result) : result;
}

function transliterate(word, lang) {
  if (!lang) return null;
  const script = languages[lang].script, doubled = $("doubleVowels").checked;
  if (script === "ethiopic") return transliterateEthiopic(word, method.value, doubled);
  if (script === "akkadian") return transliterateAkkadian(word, doubled);
  return transliteratePointed(word, script, doubled);
}

function googleUrl(text) {
  return "https://translate.google.com/?" + new URLSearchParams({ sl: "auto", tl: target.value, text, op: "translate" });
}

function dictionaryUrl(word, lang) {
  switch (translator.value) {
    case "google": return googleUrl(word);
    case "wiktionary": return "https://en.wiktionary.org/wiki/" + encodeURIComponent(word) +
      (lang ? "#" + encodeURIComponent(languages[lang].heading.replaceAll(" ", "_")) : "");
    case "amharicpro": return "https://www.amharicpro.com/index.php?" + new URLSearchParams({ dr: "101", searchkey: word });
    case "cal": return "https://cal.huc.edu/";
    case "dillmann": return "https://betamasaheft.eu/Dillmann/";
    case "leslau": return "https://archive.org/details/leslau-comparative-dictionary-of-geez-1987";
    case "akkadian": return AKKADIAN_SEARCH_URL;
  }
}

async function copyText(text) {
  if (!navigator.clipboard || !window.isSecureContext) throw new Error("Clipboard unavailable");
  await navigator.clipboard.writeText(text);
}

function addLine(cell, text, className) {
  const line = document.createElement("span");
  line.className = className;
  line.dir = "auto";
  line.textContent = text || t("table.empty");
  cell.appendChild(line);
  return line;
}

function addWord(word, lang) {
  const row = document.createElement("tr");
  const cells = Array.from({ length: 5 }, () => row.insertCell());
  const link = document.createElement("a");
  link.className = "top";
  link.dir = "auto";
  link.textContent = word;
  link.href = dictionaryUrl(word, lang);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.addEventListener("click", () => {
    if (["dillmann", "leslau", "akkadian"].includes(translator.value)) {
      const copied = translator.value === "akkadian" ? toAssyrianLanguagesQuery(word) : word;
      copyText(copied).then(() => { $("status").textContent = t("messages.wordCopied", { word: copied }); })
        .catch(error => { console.error(error); $("status").textContent = t("output.copyFailed"); });
    }
  });
  cells[0].appendChild(link);
  addLine(cells[0], transcribeWord(word, lang), "bottom");
  const translit = transliterate(word, lang);
  addLine(cells[1], translit && (target.value === "he" ? translit.hebrew : translit.latin), "top");
  addLine(cells[1], translit?.latin, "bottom");
  for (const cell of cells.slice(2)) addLine(cell, "", "top");
  $("wordList").appendChild(row);
  return { word, lang, cells };
}

function wikiTitle(word, lang) {
  if (lang === "arabic") return word.replace(/[\u0610-\u061a\u064b-\u065f\u0670ـ]/gu, "");
  if (lang === "aramaic") return word.replace(/[\u0730-\u074a]/gu, "");
  if (lang === "hebrew") return stripHebrewVowels(word);
  return word;
}

async function lookupWiki(word, lang) {
  const title = wikiTitle(word, lang), key = `${lang}:${title}`;
  if (wikiCache.has(key)) return wikiCache.get(key);
  const params = new URLSearchParams({ action: "query", prop: "revisions", rvprop: "content",
    rvslots: "main", titles: title, redirects: "1", format: "json", formatversion: "2", origin: "*" });
  const response = await fetch("https://en.wiktionary.org/w/api.php?" + params);
  if (!response.ok) throw new Error(`Wiktionary: HTTP ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error.info);
  const page = data.query?.pages?.[0];
  if (!page) throw new Error("Invalid Wiktionary response");
  const text = page.revisions?.[0]?.slots?.main?.content;
  if (!text && !page.missing) throw new Error("Missing Wiktionary content");
  const sections = (text || "").split(/^==([^=\n]+)==\s*$/m);
  const index = sections.findIndex((section, i) => i % 2 === 1 && section.trim() === languages[lang].heading);
  const section = index < 0 ? "" : sections[index + 1];
  const definition = (section.match(/^#\s+(?![:*])([^\n]+)/m)?.[1] || "")
    .replace(/\{\{(?:l|m)\|[^|{}]+\|([^|{}]+)(?:\|[^{}]*)?\}\}/gu, "$1")
    .replace(/\{\{[^{}]*\}\}/gu, "")
    .replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/gu, "$2")
    .replace(/<[^>]*>/gu, "")
    .replace(/'{2,}/g, "")
    .trim();
  const pos = section.match(/^===(?:=)?(Noun|Verb|Adjective|Adverb|Pronoun|Preposition|Conjunction|Participle)(?:=)?===\s*$/m)?.[1] || "";
  const cognates = [...section.matchAll(/\{\{cog\|(he|ar)\|([^|{}]+)(?:\|[^{}]*)?\}\}/gu)]
    .map(match => ({ lang: match[1], word: match[2].trim() }))
    .filter(item => /^[\p{Script=Hebrew}\p{Script=Arabic}\p{M}׳״ -]+$/u.test(item.word));
  const result = { definition, pos, cognates };
  wikiCache.set(key, result);
  return result;
}

async function fillWiki(rows, version) {
  let failed = false;
  let next = 0;
  async function worker() {
    while (next < rows.length && version === lookupVersion) {
      const { word, lang, cells } = rows[next++];
      if (!lang) continue;
      try {
        const result = await lookupWiki(word, lang);
        if (version !== lookupVersion) break;
        if ((target.value === "en" && result.definition) || result.pos) {
          cells[2].replaceChildren();
          addLine(cells[2], target.value === "en" ? result.definition : "", "top");
          if (result.pos) addLine(cells[2], t(`grammar.${result.pos.toLowerCase()}`), "bottom");
        }
        if (result.cognates.length) {
          cells[3].replaceChildren();
          const line = document.createElement("span");
          line.dir = "auto";
          for (const [i, cognate] of result.cognates.slice(0, 3).entries()) {
            if (i) line.append(" · ");
            const abbr = document.createElement("abbr");
            abbr.textContent = cognate.lang;
            abbr.title = t(`abbrev.${cognate.lang}`);
            line.append(abbr, " ", cognate.word);
          }
          cells[3].appendChild(line);
        }
      } catch (error) {
        console.error(error);
        failed = true;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, rows.length) }, worker));
  if (failed && version === lookupVersion) $("status").textContent = t("messages.lookupFailed", { source: "Wiktionary" });
}

function render() {
  const version = ++lookupVersion;
  clearTimeout(lookupTimer);
  $("status").textContent = "";
  $("wordList").replaceChildren();
  const words = input.value.match(/[\p{L}\p{M}ʾʿ]+(?:[-][\p{L}\p{M}ʾʿ]+)*/gu) || [];
  const languageFor = word => source.value === "auto" ? detectLanguage(word) : source.value;
  output.value = input.value.replace(/[\p{L}\p{M}ʾʿ]+(?:[-][\p{L}\p{M}ʾʿ]+)*/gu, word => transcribeWord(word, languageFor(word)))
    .replace(/[፡-፨]/gu, char => punctuation[char.codePointAt(0)] ?? char)
    .replace(/[،؛؟]/gu, char => arabicPunctuation[char]);
  const rows = words.map(word => addWord(word, languageFor(word)));
  if (rows.length) lookupTimer = setTimeout(() => fillWiki(rows, version), 500);
}

source.addEventListener("change", () => { updateTranslators(); render(); });
method.addEventListener("change", render);
target.addEventListener("change", render);
translator.addEventListener("change", render);
input.addEventListener("input", render);
$("sampleButton").addEventListener("click", () => {
  input.value = languages[source.value === "auto" ? "geez" : source.value].sample;
  render();
});
$("copyButton").addEventListener("click", () => {
  copyText(output.value).then(() => { $("status").textContent = t("output.copied"); })
    .catch(error => { console.error(error); $("status").textContent = t("output.copyFailed"); });
});
$("translateButton").addEventListener("click", () => window.open(googleUrl(input.value), "_blank", "noopener,noreferrer"));
$("settingsButton").addEventListener("click", () => $("settingsDialog").showModal());
$("doubleVowels").addEventListener("change", event => {
  localStorage.setItem("doubleVowels", String(event.target.checked));
  render();
});
$("uiLanguage").addEventListener("change", event => setLanguage(event.target.value).catch(reportLoadError));
$("theme").addEventListener("change", event => setTheme(event.target.value).catch(reportLoadError));

async function initialize() {
  english = await loadYaml("i18n/en.yaml");
  strings = english;
  const savedLanguage = localStorage.getItem("uiLanguage");
  const languageOptions = Array.from($("uiLanguage").options, option => option.value);
  const browserLanguage = navigator.language.toLowerCase().split("-")[0];
  const lang = languageOptions.includes(savedLanguage) ? savedLanguage
    : (languageOptions.includes(browserLanguage) ? browserLanguage : "en");
  const savedTheme = localStorage.getItem("theme");
  const themeOptions = Array.from($("theme").options, option => option.value);
  const theme = themeOptions.includes(savedTheme) ? savedTheme
    : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  $("doubleVowels").checked = localStorage.getItem("doubleVowels") === "true";
  updateTranslators();
  await Promise.all([setLanguage(lang), setTheme(theme)]);
}
initialize().catch(reportLoadError);
