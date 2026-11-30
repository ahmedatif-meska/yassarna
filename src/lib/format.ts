const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';

/** Western digits → Arabic-Indic digits (٠١٢٣), as the Arabic interface shows numbers. */
export function arabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_INDIC[Number(d)]);
}

/** The end-of-ayah sign with its number, shown after an ayah in a list of ayat. */
export function ayahEnd(ayahNumber: number): string {
  return `۝${arabicDigits(ayahNumber)}`;
}
