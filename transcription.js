  const consonantRows = {
    0x1200: { geez: "ה", amharic: "ה" },
    0x1208: { geez: "ל", amharic: "ל" },
    0x1210: { geez: "ח", amharic: "ח" },
    0x1218: { geez: "מ", amharic: "מ" },
    0x1220: { geez: "שׂ", amharic: "ס" },
    0x1228: { geez: "ר", amharic: "ר" },
    0x1230: { geez: "ס", amharic: "ס" },
    0x1238: { geez: "שׁ", amharic: "שׁ" },
    0x1240: { geez: "ק", amharic: "ק" },
    0x1250: { geez: "ק׳", amharic: "ק׳" },
    0x1260: { geez: "ב", amharic: "ב" },
    0x1268: { geez: "ו", amharic: "ו" },
    0x1270: { geez: "ת", amharic: "ת" },
    0x1278: { geez: "צ׳", amharic: "צ׳" },
    0x1280: { geez: "ח׳", amharic: "ח" },
    0x1290: { geez: "נ", amharic: "נ" },
    0x1298: { geez: "נ׳", amharic: "נ׳" },
    0x12A0: { geez: "א", amharic: "א" },
    0x12A8: { geez: "כ", amharic: "כ" },
    0x12B8: { geez: "כ׳", amharic: "ח" },
    0x12C8: { geez: "ו", amharic: "ו" },
    0x12D0: { geez: "ע", amharic: "א" },
    0x12D8: { geez: "ז", amharic: "ז" },
    0x12E0: { geez: "ז׳", amharic: "ז׳" },
    0x12E8: { geez: "י", amharic: "י" },
    0x12F0: { geez: "ד", amharic: "ד" },
    0x12F8: { geez: "ד׳", amharic: "ג׳" },
    0x1300: { geez: "ג׳", amharic: "ג׳" },
    0x1308: { geez: "ג", amharic: "ג" },
    0x1318: { geez: "ג׳", amharic: "ג׳" },
    0x1320: { geez: "ט", amharic: "ט" },
    0x1328: { geez: "צ׳", amharic: "צ׳" },
    0x1330: { geez: "פ׳", amharic: "פ׳" },
    0x1338: { geez: "צ", amharic: "צ" },
    0x1340: { geez: "צ׳", amharic: "צ" },
    0x1348: { geez: "פ", amharic: "פ" },
    0x1350: { geez: "פּ", amharic: "פּ" }
  };
  const punctuation = {
    0x1361: " ", 0x1362: ".", 0x1363: ",", 0x1364: ";",
    0x1365: ":", 0x1366: ":", 0x1367: "?", 0x1368: "¶"
  };
  const arabicLetters = {
    "ا": "א", "أ": "א", "إ": "א", "آ": "א", "ٱ": "א", "ء": "א",
    "ؤ": "ו", "ئ": "י", "ب": "ב", "ت": "ת", "ث": "ת׳", "ج": "ג׳",
    "ح": "ח", "خ": "ח׳", "د": "ד", "ذ": "ד׳", "ر": "ר", "ز": "ז",
    "س": "ס", "ش": "שׁ", "ص": "צ", "ض": "צ׳", "ط": "ט", "ظ": "ט׳",
    "ع": "ע", "غ": "ע׳", "ف": "פ", "ق": "ק", "ك": "כ", "ل": "ל",
    "م": "מ", "ن": "נ", "ه": "ה", "ة": "ה", "و": "ו", "ي": "י", "ى": "א"
  };
  const arabicPunctuation = { "،": ",", "؛": ";", "؟": "?" };
  const syriacLetters = {
    "ܐ": "א", "ܒ": "ב", "ܓ": "ג", "ܕ": "ד", "ܗ": "ה", "ܘ": "ו",
    "ܙ": "ז", "ܚ": "ח", "ܛ": "ט", "ܝ": "י", "ܟ": "כ", "ܠ": "ל",
    "ܡ": "מ", "ܢ": "נ", "ܣ": "ס", "ܥ": "ע", "ܦ": "פ", "ܨ": "צ",
    "ܩ": "ק", "ܪ": "ר", "ܫ": "שׁ", "ܬ": "ת"
  };
  const finals = { "כ": "ך", "מ": "ם", "נ": "ן", "פ": "ף", "צ": "ץ" };
  function transcribe(text, mode) {
    let result = "";
    for (const character of text) {
      const code = character.codePointAt(0);
      if (punctuation[code] !== undefined) {
        result += punctuation[code];
      } else if (code >= 0x1200 && code <= 0x1357 && consonantRows[code - code % 8]) {
        result += consonantRows[code - code % 8][mode];
      } else {
        result += character;
      }
    }
    return result.replace(/([כמנפצ])(?=[\s.,;:?!]|$)/g, letter => finals[letter]);
  }

  function transcribeArabic(text) {
    let result = "";
    const normalized = text.replace(/[\u0621-\u064a][\u064b-\u065f]*/gu, part => part.normalize("NFC"));
    for (const character of normalized) {
      if (/[\u0610-\u061a\u064b-\u065f\u0670]/u.test(character) || character === "ـ") {
        continue;
      }
      result += arabicLetters[character] ?? arabicPunctuation[character] ?? character;
    }
    return result.replace(/([כמנפצ])(?=׳?(?:[^\p{L}\p{M}׳]|$))/gu, letter => finals[letter]);
  }

  function transcribeSyriac(text) {
    let result = "";
    for (const character of text) {
      if (/[\u0730-\u074a]/u.test(character)) continue;
      result += syriacLetters[character] ?? character;
    }

const akkadianConsonants = {
    "ʾ": "א", "ʿ": "ע", b: "ב", g: "ג", d: "ד", w: "ו", z: "ז", "ḫ": "ח",
    "ṭ": "ט", y: "י", k: "כ", l: "ל", m: "מ", n: "נ", s: "ס", p: "פ",
    "ṣ": "צ", q: "ק", r: "ר", "š": "ש", t: "ת"
};
const hebrewLatin = {
    א: "ʾ", ב: "b", ג: "g", ד: "d", ה: "h", ו: "w", ז: "z", ח: "ḥ", ט: "ṭ",
    י: "y", כ: "k", ך: "k", ל: "l", מ: "m", ם: "m", נ: "n", ן: "n",
    ס: "s", ע: "ʿ", פ: "p", ף: "p", צ: "ṣ", ץ: "ṣ", ק: "q", ר: "r", ש: "š", ת: "t"
};
const ethiopicLatin = {
    0x1200: "h", 0x1208: "l", 0x1210: "ḥ", 0x1218: "m", 0x1220: "s",
    0x1228: "r", 0x1230: "s", 0x1238: "š", 0x1240: "q", 0x1250: "q",
    0x1260: "b", 0x1268: "v", 0x1270: "t", 0x1278: "č", 0x1280: "ḫ",
    0x1290: "n", 0x1298: "ñ", 0x12a0: "ʾ", 0x12a8: "k", 0x12b8: "ḫ",
    0x12c8: "w", 0x12d0: "ʿ", 0x12d8: "z", 0x12e0: "ž", 0x12e8: "y",
    0x12f0: "d", 0x12f8: "ḏ", 0x1300: "ǧ", 0x1308: "g", 0x1318: "ǧ",
    0x1320: "ṭ", 0x1328: "č", 0x1330: "p", 0x1338: "ṣ", 0x1340: "ṣ",
    0x1348: "f", 0x1350: "p"
};
const hebrewVowels = {
    a: "ַ", "ā": "ָא", e: "ֶ", "ē": "ֵ", i: "ִ", "ī": "ִי",
    o: "ָ", "ō": "וֹ", u: "ֻ", "ū": "וּ", "ə": "ְ", "": ""
};

function finalHebrew(text) {
    return text.replace(/([כמנפצ])(?=׳?(?:[^\p{L}\p{M}׳]|$))/gu, letter => finals[letter]);
}

function transcribeAkkadian(text) {
    let result = "";
    for (const original of text.normalize("NFC")) {
      const char = original.toLowerCase();
      if (/[eēê]/u.test(char)) result += "ע";
      else if (/[aāâiīîoōôuūû]/u.test(char)) continue;
      else result += akkadianConsonants[char] ?? original;
    }
    return finalHebrew(result);
}

function stripHebrewVowels(text) {
    return text.normalize("NFD").replace(/[\u05b0-\u05bb\u05bd\u05bf\u05c7]/gu, "").normalize("NFC");
}

function romanConsonants(hebrew) {
    return Array.from(hebrew, char => hebrewLatin[char] ?? (/[\u05b0-\u05c7׳]/u.test(char) ? "" : char)).join("");
}

function toArabizi(text, doubleVowels, akkadian = false) {
    return Array.from(text.normalize("NFC").toLowerCase(), char => {
      if (akkadian && /[eēê]/u.test(char)) return "3";
      const mapped = { "ʾ": "2", "ʿ": "3", "ḫ": "5", "ṭ": "6", "ḥ": "7", "ṣ": "9", "š": "sh", "ġ": "gh",
        "ā": "a", "ē": "e", "ī": "i", "ō": "o", "ū": "u", "â": "a", "ê": "e", "î": "i", "ô": "o", "û": "u" }[char];
      if (mapped && doubleVowels && /[āēīōūâêîôû]/u.test(char)) return mapped + mapped;
      return mapped ?? char;
    }).join("").replace(/kh/g, "5");
}

function transliterateEthiopic(word, mode, doubleVowels) {
    const chars = Array.from(word);
    let hebrew = "", latin = "";
    for (let i = 0; i < chars.length; i++) {
      const code = chars[i].codePointAt(0), row = code - code % 8;
      if (!consonantRows[row] || code < 0x1200 || code > 0x1357) {
        hebrew += chars[i]; latin += chars[i]; continue;
      }
      const order = code % 8;
      const vowel = ["a", "ū", "ī", "ā", "ē", "ə", "ō", "wā"][order];
      const final = i === chars.length - 1;
      let consonant = consonantRows[row][mode];
      if (final) consonant = finalHebrew(consonant);
      hebrew += consonant + (vowel === "wā" ? "וָא" : vowel === "ə" && final ? "" : hebrewVowels[vowel]);
      latin += ethiopicLatin[row] + (vowel === "ə" && final ? "" : vowel);
    }
    return { hebrew, latin: toArabizi(latin, doubleVowels) };
}

function transliterateAkkadian(word, doubleVowels) {
    const chars = Array.from(word.normalize("NFC").toLowerCase());
    let hebrew = "";
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      const normalized = c.normalize("NFD").replace(/\p{M}/gu, "");
      const vowel = /[aeiou]/u.test(normalized);
      if (vowel) {
        const long = /[āēīōūâêîôû]/u.test(c);
        if (normalized === "e") {
          hebrew += "ע" + hebrewVowels[long ? "ē" : "e"];
        } else {
          hebrew += hebrewVowels[long ? { a: "ā", i: "ī", o: "ō", u: "ū" }[normalized] : normalized];
        }
      } else if (akkadianConsonants[c]) {
        const final = !chars.slice(i + 1).some(next => akkadianConsonants[next] || /[eēê]/u.test(next));
        hebrew += final ? finalHebrew(akkadianConsonants[c]) : akkadianConsonants[c];
        if (!/[aeiouāēīōūâêîôû]/u.test(chars[i + 1] || "") && !final) hebrew += "ְ";
        else if (/[eēê]/u.test(chars[i + 1] || "")) hebrew += "ְ";
      } else hebrew += c;
    }
    return { hebrew, latin: toArabizi(word, doubleVowels, true) };
}

function transliteratePointed(word, script, doubleVowels) {
    if (script === "hebrew") {
      if (!/[\u05b0-\u05bb\u05c7]/u.test(word)) return null;
      const vowelLatin = { "ְ": "ə", "ֱ": "e", "ֲ": "a", "ֳ": "o", "ִ": "i", "ֵ": "ē", "ֶ": "e", "ַ": "a", "ָ": "ā", "ֹ": "ō", "ֻ": "u" };
      const latin = Array.from(word.normalize("NFD"), c => hebrewLatin[c] ?? vowelLatin[c] ?? "").join("");
      return { hebrew: word, latin: toArabizi(latin, doubleVowels) };
    }
    const vowelMap = script === "arabic"
      ? { "َ": "a", "ِ": "i", "ُ": "u", "ْ": "ə" }
      : { "ܰ": "a", "ܳ": "ā", "ܶ": "e", "ܺ": "i", "ܽ": "u", "ܿ": "o" };
    if (!Array.from(word).some(c => vowelMap[c])) return null;
    const letters = script === "arabic" ? arabicLetters : syriacLetters;
    const chars = Array.from(word.normalize("NFC"));
    let hebrew = "", latin = "";
    for (let i = 0; i < chars.length; i++) {
      const letter = letters[chars[i]];
      if (!letter) continue;
      let vowel = vowelMap[chars[i + 1]] || "";
      if (vowel) i++;
      if (script === "arabic" && ((vowel === "a" && chars[i + 1] === "ا") ||
        (vowel === "i" && chars[i + 1] === "ي") || (vowel === "u" && chars[i + 1] === "و"))) {
        vowel = { a: "ā", i: "ī", u: "ū" }[vowel]; i++;
      }
      const final = !chars.slice(i + 1).some(c => letters[c]);
      hebrew += (final ? finalHebrew(letter) : letter) + (vowel === "ə" && final ? "" : hebrewVowels[vowel]);
      latin += romanConsonants(letter) + (vowel === "ə" && final ? "" : vowel);
    }
    return { hebrew, latin: toArabizi(latin, doubleVowels) };
}
    return result.replace(/([כמנפצ])(?=[^\p{L}\p{M}]|$)/gu, letter => finals[letter]);
  }
