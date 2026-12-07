export interface MedicationSuggestion {
  label: string;
  searchTerms: string[];
  typicalPurpose?: string;
}

/**
 * Curated offline list of common Israeli prescription medications & supplements
 * to help avoid phonetic typos while always allowing free text.
 */
export const ISRAELI_MEDICATIONS: MedicationSuggestion[] = [
  { label: 'מיקרופירין (אספירין)', searchTerms: ['מיקרופירין', 'אספירין', 'micropirin', 'aspirin', 'קרטיה', 'cartia'], typicalPurpose: 'דילול דם' },
  { label: 'קרטיה (אספירין)', searchTerms: ['קרטיה', 'cartia', 'אספירין'], typicalPurpose: 'דילול דם' },
  { label: 'אליקוויס (Eliquis)', searchTerms: ['אליקוויס', 'eliquis', 'אפיקסבן', 'apixaban'], typicalPurpose: 'דילול דם' },
  { label: 'קסרלטו (Xarelto)', searchTerms: ['קסרלטו', 'xarelto', 'ריברוקסבן'], typicalPurpose: 'דילול דם' },
  { label: 'פלביקס (Plavix)', searchTerms: ['פלביקס', 'plavix', 'קלופידוגרל'], typicalPurpose: 'דילול דם' },
  { label: 'קומדין (Coumadin)', searchTerms: ['קומדין', 'coumadin', 'וורפרין'], typicalPurpose: 'דילול דם' },
  { label: 'ליפיטור (אטורבסטטין)', searchTerms: ['ליפיטור', 'lipitor', 'אטורבסטטין', 'atorvastatin', 'ליטורבה'], typicalPurpose: 'כולסטרול' },
  { label: 'קרסטור (רוזובסטטין)', searchTerms: ['קרסטור', 'crestor', 'רוזובסטטין', 'סטטור', 'stator'], typicalPurpose: 'כולסטרול' },
  { label: 'סימוביל (סימבסטטין)', searchTerms: ['סימוביל', 'simovil', 'סימבסטטין', 'simvastatin'], typicalPurpose: 'כולסטרול' },
  { label: 'איזטרול (Ezetrol)', searchTerms: ['איזטרול', 'ezetrol', 'אזטימיב'], typicalPurpose: 'כולסטרול' },
  { label: 'נורווסק (אמלודיפין)', searchTerms: ['נורווסק', 'norvasc', 'אמלודיפין', 'amlodipine', 'אמלו'], typicalPurpose: 'לחץ דם' },
  { label: 'טריטייס (רמיפריל)', searchTerms: ['טריטייס', 'tritace', 'רמיפריל', 'ramipril'], typicalPurpose: 'לחץ דם' },
  { label: 'אקספורג׳ (Exforge)', searchTerms: ['אקספורג', 'exforge', 'ולסרטן'], typicalPurpose: 'לחץ דם' },
  { label: 'אוקסאר / לוסרדקס (לוסרטן)', searchTerms: ['אוקסאר', 'לוסרדקס', 'losardex', 'ocsaar', 'לוסרטן'], typicalPurpose: 'לחץ דם' },
  { label: 'קרדילוק (ביסופרולול)', searchTerms: ['קרדילוק', 'cardiloc', 'ביסופרולול', 'bisoprolol', 'קונקור', 'concor'], typicalPurpose: 'לחץ דם / דופק' },
  { label: 'נורמיטן (אטנולול)', searchTerms: ['נורמיטן', 'normiten', 'אטנולול'], typicalPurpose: 'לחץ דם / דופק' },
  { label: 'פוסיד (פורוסמיד)', searchTerms: ['פוסיד', 'fusid', 'פורוסמיד', 'furosemide'], typicalPurpose: 'משתן / בצקות' },
  { label: 'דיזותיאזיד', searchTerms: ['דיזותיאזיד', 'disothiazide'], typicalPurpose: 'לחץ דם / משתן' },
  { label: 'גלוקופאג׳ (מטפורמין)', searchTerms: ['גלוקופאג', 'גלוקומין', 'glucophage', 'glucomin', 'מטפורמין', 'metformin'], typicalPurpose: 'סוכרת' },
  { label: 'ג׳רדיאנס (Jardiance)', searchTerms: ['גרדיאנס', 'ג׳רדיאנס', 'jardiance'], typicalPurpose: 'סוכרת / לב' },
  { label: 'אוזמפיק (Ozempic)', searchTerms: ['אוזמפיק', 'ozempic'], typicalPurpose: 'סוכרת' },
  { label: 'ג׳נוביה / ג׳נואט (Januvia)', searchTerms: ['גנוביה', 'ג׳נוביה', 'גנואט', 'januvia', 'januet'], typicalPurpose: 'סוכרת' },
  { label: 'אינסולין לנטוס / טוג׳או', searchTerms: ['אינסולין', 'לנטוס', 'טוגאו', 'lantus', 'toujeo', 'insulin'], typicalPurpose: 'סוכרת' },
  { label: 'אומפרדקס (אומפרזול)', searchTerms: ['אומפרדקס', 'omepradex', 'אומפרזול', 'לוסק', 'losec'], typicalPurpose: 'קיבה / צרבת' },
  { label: 'נקסיום (Nexium)', searchTerms: ['נקסיום', 'nexium', 'אסומפרזול'], typicalPurpose: 'קיבה / צרבת' },
  { label: 'אלטרוקסין / יוטירוקס', searchTerms: ['אלטרוקסין', 'יוטירוקס', 'eltroxin', 'euthyrox', 'סינטרואיד'], typicalPurpose: 'בלוטת התריס' },
  { label: 'אומניק / טמסולין', searchTerms: ['אומניק', 'טמסולין', 'omnic', 'tamsulin'], typicalPurpose: 'ערמונית' },
  { label: 'אלוריל (אלופורינול)', searchTerms: ['אלוריל', 'alloril', 'אלופורינול', 'זילול'], typicalPurpose: 'חומצת שתן / גאוט' },
  { label: 'ציפרלקס (אסציטלופרם)', searchTerms: ['ציפרלקס', 'cipralex', 'אסציטלופרם', 'אסטו', 'esto'], typicalPurpose: 'מצב רוח / חרדה' },
  { label: 'בונדורמין / סטילנוקס', searchTerms: ['בונדורמין', 'סטילנוקס', 'bondormin', 'stilnox', 'זודורם'], typicalPurpose: 'שינה' },
  { label: 'ויטמין D', searchTerms: ['ויטמין d', 'ויטמין די', 'vitamin d'], typicalPurpose: 'תוסף תזונה' },
  { label: 'ויטמין B12', searchTerms: ['ויטמין b12', 'בי 12', 'b12'], typicalPurpose: 'תוסף תזונה' },
  { label: 'סידן (קלציום)', searchTerms: ['סידן', 'קלציום', 'calcium', 'קלטרט'], typicalPurpose: 'עצמות / תוסף' },
  { label: 'מגנזיום', searchTerms: ['מגנזיום', 'magnesium'], typicalPurpose: 'תוסף תזונה' },
  { label: 'אומגה 3', searchTerms: ['אומגה', 'omega'], typicalPurpose: 'תוסף תזונה' },
  { label: 'טיפות עיניים (גלאוקומה / יובש)', searchTerms: ['טיפות עיניים', 'גלאוקומה', 'קסלטן', 'הילו', 'systane'], typicalPurpose: 'עיניים' },
];

export function filterMedicationSuggestions(query: string): MedicationSuggestion[] {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) {
    return [];
  }
  return ISRAELI_MEDICATIONS.filter((item) => {
    if (item.label.toLowerCase().includes(normalized)) {
      return true;
    }
    return item.searchTerms.some((term) => term.toLowerCase().includes(normalized));
  }).slice(0, 6);
}
