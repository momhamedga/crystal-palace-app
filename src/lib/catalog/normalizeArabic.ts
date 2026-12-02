const ARABIC_DIACRITICS_REGEX =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
const TATWEEL_REGEX = /\u0640/g;
const ALEF_FORMS_REGEX = /[\u0622\u0623\u0625\u0671]/g;
const ALEF_MAQSURA_REGEX = /\u0649/g;
const TA_MARBUTA_REGEX = /\u0629/g;
const ARABIC_INDIC_DIGITS_REGEX = /[\u0660-\u0669]/g;
const EXTENDED_ARABIC_INDIC_DIGITS_REGEX = /[\u06F0-\u06F9]/g;

/**
 * Normalizes Arabic and mixed-script text for case-insensitive, diacritic-insensitive search:
 * lowercases, trims, collapses whitespace, strips tashkeel/diacritics and tatweel,
 * unifies alef forms (أ إ آ ٱ -> ا), alef maqsura (ى -> ي), ta marbuta (ة -> ه),
 * and converts Arabic-Indic digits (٠-٩ / ۰-۹) to Western digits (0-9).
 */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(TATWEEL_REGEX, '')
    .replace(ALEF_FORMS_REGEX, 'ا')
    .replace(ALEF_MAQSURA_REGEX, 'ي')
    .replace(TA_MARBUTA_REGEX, 'ه')
    .replace(ARABIC_INDIC_DIGITS_REGEX, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(EXTENDED_ARABIC_INDIC_DIGITS_REGEX, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .trim()
    .replace(/\s+/g, ' ');
}
