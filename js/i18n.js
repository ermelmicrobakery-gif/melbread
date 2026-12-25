// Every text is written once as L(Italian, Norwegian, English).
export let lang = 'it';
export const LANGS = { it: 'Italiano', nb: 'Norsk', en: 'English' };
export const setLang = l => { if (LANGS[l]) { lang = l; document.documentElement.lang = l } };
export const L = (it, nb, en) => ({ it, nb, en });
export const t = o => o == null ? '' : typeof o === 'string' ? o : o[lang] ?? o.it;
export const locale = () => ({ it: 'it-IT', nb: 'nb-NO', en: 'en-GB' })[lang];
