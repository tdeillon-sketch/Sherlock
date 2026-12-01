// French elision before a first name: "le profil d'Emma", "de Lucas".
// Vowels and h (Hugo, Hélène take "d'"). y elides before a consonant (Yves,
// Yvonne take "d'"); y before a vowel does not (Yanis, Yann take "de").
// Passed to FR templates as {{deName}}; EN templates simply ignore it.
export function deName(name: string): string {
  const n = name.trim();
  return /^(?:[aeiouhàâäéèêëîïôöùûüœæ]|y(?![aeiouyàâäéèêëîïôöùûü]))/i.test(n) ? `d'${n}` : `de ${n}`;
}
