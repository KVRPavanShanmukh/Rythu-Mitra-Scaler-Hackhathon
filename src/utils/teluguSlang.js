export const STATES_AND_SLANGS = [
  {
    stateId: 'ap',
    stateLabel: 'ఆంధ్రప్రదేశ్ (Andhra Pradesh)',
    shortLabel: 'ఆంధ్రప్రదేశ్',
    slangs: [
      {
        slangId: 'coastal',
        slangLabel: 'కోస్తా ఆంధ్ర యాస',
        districts: 'గుంటూరు, కృష్ణా, గోదావరి, ప్రకాశం, నెల్లూరు',
        samplePhrase: 'చేనులో పైరు బాగుండాలంటే ఇలా చేయండి',
      },
      {
        slangId: 'rayalaseema',
        slangLabel: 'రాయలసీమ యాస',
        districts: 'అనంతపురం, కర్నూలు, కడప, చిత్తూరు, తిరుపతి',
        samplePhrase: 'చేలో పంటను జాగ్రత్తగా సూసుకోండి అన్నయ్యా',
      },
      {
        slangId: 'uttarandhra',
        slangLabel: 'ఉత్తరాంధ్ర యాస',
        districts: 'శ్రీకాకుళం, విజయనగరం, విశాఖపట్నం, అనకాపల్లి',
        samplePhrase: 'మడిలో ఇలా సెయ్యండి బాబూ, మంచిది',
      },
    ],
  },
  {
    stateId: 'ts',
    stateLabel: 'తెలంగాణ (Telangana)',
    shortLabel: 'తెలంగాణ',
    slangs: [
      {
        slangId: 'telangana',
        slangLabel: 'తెలంగాణ యాస',
        districts: 'వరంగల్, నల్గొండ, నిజామాబాద్, కరీంనగర్, ఖమ్మం',
        samplePhrase: 'చేనుల ఇట్లా జెయ్యుర్రి రైతన్నా, మస్తుగ ఉంటది',
      },
    ],
  },
  {
    stateId: 'other',
    stateLabel: 'ఇతర రాష్ట్రం (తెలుగు)',
    shortLabel: 'ఇతర రాష్ట్రం',
    slangs: [
      {
        slangId: 'standard',
        slangLabel: 'సాధారణ తెలుగు',
        districts: 'కర్ణాటక / తమిళనాడు / ఒడిశా సరిహద్దు ప్రాంతాలు',
        samplePhrase: 'మీ పంట సమస్యకు స్పష్టమైన తెలుగులో సలహా',
      },
    ],
  },
];

export function getSlangMeta(slangId) {
  for (const state of STATES_AND_SLANGS) {
    const found = state.slangs.find((s) => s.slangId === slangId);
    if (found) {
      return { ...found, stateId: state.stateId, stateLabel: state.shortLabel };
    }
  }
  return {
    slangId: 'coastal',
    slangLabel: 'కోస్తా ఆంధ్ర యాస',
    stateId: 'ap',
    stateLabel: 'ఆంధ్రప్రదేశ్',
    districts: 'గుంటూరు, కృష్ణా, గోదావరి, ప్రకాశం, నెల్లూరు',
  };
}

const REGIONAL_VOCAB_MAP = {
  common: [
    ['వేరుశెనగ', 'వేరుశనగ'],
    ['వేరు శనగ', 'వేరుశనగ'],
    ['చెనక్కాయ', 'వేరుశనగ'],
    ['పల్లీ', 'వేరుశనగ'],
    ['మిరప', 'మిర్చి'],
    ['వడ్లు', 'వరి'],
    ['చీడ', 'పురుగు'],
    ['పెరగడం లేదు', 'ఎదుగుదల తక్కువ'],
    ['సరిగా పెరగ', 'ఎదుగుదల తక్కువ'],
  ],
  rayalaseema: [
    ['చేలో', 'పొలంలో'],
    ['సూడండి', 'చూడండి'],
    ['సెప్ప', 'చెప్ప'],
    ['బూడిద మచ్చ', 'మచ్చ'],
  ],
  uttarandhra: [
    ['మడిలో', 'పొలంలో'],
    ['పాదిలో', 'పొలంలో'],
    ['సెయ్య', 'చేయ'],
  ],
  telangana: [
    ['చేనుల', 'పొలంలో'],
    ['పంటల', 'పొలంలో'],
    ['జెయ్య', 'చేయ'],
  ],
  coastal: [
    ['చేనులో', 'పొలంలో'],
  ],
};

/**
 * Normalizes regional Telugu farmer expressions into canonical agricultural terms
 * while keeping speech recognition configured to standard `te-IN`.
 */
export function normalizeRegionalExpressions(rawText, slangId = 'coastal') {
  let normalized = (rawText || '').trim().toLowerCase();
  if (!normalized) return '';

  const rules = [
    ...REGIONAL_VOCAB_MAP.common,
    ...(REGIONAL_VOCAB_MAP[slangId] || []),
  ];

  for (const [regionalTerm, canonicalTerm] of rules) {
    normalized = normalized.replaceAll(regionalTerm, canonicalTerm);
  }

  return normalized;
}

/**
 * Converts standard Telugu agricultural guidance into the farmer's regional
 * district slang for display on screen, while preserving standard Telugu for audio TTS.
 */
export function formatTextInSlang(standardText, slangId) {
  if (!standardText) return '';
  if (!slangId || slangId === 'standard') return standardText;

  let text = standardText;

  if (slangId === 'coastal') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్కారం అండీ, మన రైతన్నా!')
      .replace(/చేయవలసినవి:/g, 'రైతన్నా, చేయాల్సిన పనులు ఇవిగో:')
      .replace(/తక్షణ జాగ్రత్తలు:/g, 'వెంటనే చేయాల్సిన పనులు:')
      .replace(/పొలంలో/g, 'చేనులో')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు')
      .replace(/పిచికారీ చేయండి/g, 'స్ప్రే చేయండి')
      .replace(/చూడండి\./g, 'చూసుకోండి.');
    return text;
  }

  if (slangId === 'rayalaseema') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే అన్నయ్యా!')
      .replace(/చేయవలసినవి:/g, 'అన్నయ్యా, సూసుకోవాల్సిన పనులు:')
      .replace(/తక్షణ జాగ్రత్తలు:/g, 'వెంటనే సేయాల్సిన పనులు:')
      .replace(/పొలంలో/g, 'చేలో')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు')
      .replace(/పిచికారీ చేయండి/g, 'మందు కొట్టండి')
      .replace(/చూడండి/g, 'సూడండి')
      .replace(/చేయండి/g, 'సేయండి')
      .replace(/చేయించండి/g, 'సేయించండి')
      .replace(/వేయండి/g, 'ఏయండి')
      .replace(/పెట్టండి/g, 'బెట్టండి')
      .replace(/కట్టండి/g, 'గట్టండి')
      .replace(/చెప్పండి/g, 'సెప్పండి')
      .replace(/వస్తుంది/g, 'వస్తాది')
      .replace(/తగ్గుతుంది/g, 'తగ్గుతాది')
      .replace(/మారకపోతే/g, 'మారకుంటే');
    return `అన్నయ్యా, ${text}`;
  }

  if (slangId === 'uttarandhra') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే బాబూ!')
      .replace(/చేయవలసినవి:/g, 'బాబూ, సెయ్యాల్సిన పనులు:')
      .replace(/తక్షణ జాగ్రత్తలు:/g, 'వెంటనే సెయ్యాల్సినవి:')
      .replace(/పొలంలో/g, 'మడిలో')
      .replace(/పొలాన్ని/g, 'మడిని')
      .replace(/నీరు/g, 'నీళ్లు')
      .replace(/పిచికారీ చేయండి/g, 'స్ప్రే సెయ్యండి బాబూ')
      .replace(/చూడండి/g, 'సూడండి')
      .replace(/చేయండి/g, 'సెయ్యండయ్యా')
      .replace(/వేయండి/g, 'ఏయండి')
      .replace(/పెట్టండి/g, 'ఎట్టండి')
      .replace(/చెప్పండి/g, 'సెప్పండి')
      .replace(/రాలిపోతాయి/g, 'రాలిపోతాయయ్యా');
    return `బాబూ, ${text}`;
  }

  if (slangId === 'telangana') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే రైతన్నా! ఎట్లున్నవ్?')
      .replace(/చేయవలసినవి:/g, 'రైతన్నా, ఇవి జెయ్యాలె:')
      .replace(/తక్షణ జాగ్రత్తలు:/g, 'వెంటనే ఇవి జెయ్యాలె:')
      .replace(/పొలంలో/g, 'చేనుల')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు')
      .replace(/పిచికారీ చేయండి/g, 'పిచికారీ జెయ్యుర్రి')
      .replace(/చూడండి/g, 'సూడుర్రి')
      .replace(/చేయండి/g, 'జెయ్యాలె')
      .replace(/చేయించండి/g, 'జెయిచ్చుర్రి')
      .replace(/వేయండి/g, 'ఎయ్యాలె')
      .replace(/పెట్టండి/g, 'బెట్టుర్రి')
      .replace(/కట్టండి/g, 'గట్టుర్రి')
      .replace(/చెప్పండి/g, 'సెప్పుర్రి')
      .replace(/వస్తుంది/g, 'వస్తది')
      .replace(/ఉంటే/g, 'ఉంటె')
      .replace(/మంచిది/g, 'మస్తుగ మంచిది');
    return text;
  }

  return text;
}
