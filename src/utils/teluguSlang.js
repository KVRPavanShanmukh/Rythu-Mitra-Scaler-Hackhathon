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
    ['పురుగులు పడుతున్నాయి', 'పురుగులు'],
    ['పెరగడం లేదు', 'ఎదుగుదల తక్కువ'],
    ['సరిగా పెరగ', 'ఎదుగుదల తక్కువ'],
    ['yellowing', 'పసుపు'],
    ['yellow', 'పసుపు'],
    ['spots', 'మచ్చలు'],
    ['spot', 'మచ్చ'],
    ['wilting', 'వాడు'],
    ['wilt', 'వాడు'],
    ['drying', 'ఎండిపో'],
    ['dry', 'ఎండిపో'],
    ['root rot', 'వేరు కుళ్ళు'],
    ['pest', 'పురుగు'],
    ['insects', 'పురుగులు'],
    ['worms', 'పురుగులు'],
    ['bugs', 'పురుగులు'],
    ['poor growth', 'ఎదుగుదల తక్కువ'],
    ['leaves', 'ఆకులు'],
    ['leaf', 'ఆకు'],
    ['crop', 'పంట'],
    ['plant', 'మొక్క'],
  ],
  rayalaseema: [
    ['చేలో', 'పొలంలో'],
    ['సూడండి', 'చూడండి'],
    ['సెప్ప', 'చెప్ప'],
    ['బూడిద మచ్చ', 'మచ్చ'],
    ['ఎర్ర నల్లి', 'నల్లి'],
    ['వాడిపోతాంది', 'వాడిపో'],
  ],
  uttarandhra: [
    ['మడిలో', 'పొలంలో'],
    ['పాదిలో', 'పొలంలో'],
    ['సెయ్య', 'చేయ'],
    ['వంగిపో', 'వాడు'],
    ['ఎండిపోతాంది', 'ఎండిపో'],
  ],
  telangana: [
    ['చేనుల', 'పొలంలో'],
    ['పంటల', 'పొలంలో'],
    ['జెయ్య', 'చేయ'],
    ['మస్తుగ', 'చాలా'],
    ['రాలిపోతున్నయ్', 'రాలిపో'],
  ],
  coastal: [
    ['చేనులో', 'పొలంలో'],
    ['తోటలో', 'పొలంలో'],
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
      .replace(/సురక్షితమైన మొదటి జాగ్రత్తలు:/g, 'రైతన్నా, మొదట ఈ జాగ్రత్తలు తీసుకోండి:')
      .replace(/తదుపరి సహాయం కోసం చెప్పండి:/g, 'మరింత సమాచారం కోసం ఇది చెప్పండి:')
      .replace(/పొలంలో/g, 'చేనులో')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు')
      .replace(/చూడండి\./g, 'చూసుకోండి.');
    return text;
  }

  if (slangId === 'rayalaseema') {
    text = text
      .replace(/నమస్కారం రైతన్నా!/g, 'నమస్తే అన్నయ్యా!')
      .replace(/సురక్షితమైన మొదటి జాగ్రత్తలు:/g, 'అన్నయ్యా, మొదట ఈ జాగ్రత్తలు సూసుకోండి:')
      .replace(/తదుపరి సహాయం కోసం చెప్పండి:/g, 'ఇంకా వివరంగా సెప్పండి అన్నయ్యా:')
      .replace(/పొలంలో/g, 'చేలో')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు')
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
      .replace(/సురక్షితమైన మొదటి జాగ్రత్తలు:/g, 'బాబూ, మొదట ఈ జాగ్రత్తలు సూడండి:')
      .replace(/తదుపరి సహాయం కోసం చెప్పండి:/g, 'మరిన్ని వివరాలు సెప్పండి బాబూ:')
      .replace(/పొలంలో/g, 'మడిలో')
      .replace(/పొలాన్ని/g, 'మడిని')
      .replace(/నీరు/g, 'నీళ్లు')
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
      .replace(/సురక్షితమైన మొదటి జాగ్రత్తలు:/g, 'రైతన్నా, మొదట ఈ జాగ్రత్తలు జెయ్యాలె:')
      .replace(/తదుపరి సహాయం కోసం చెప్పండి:/g, 'ఇంకా వివరాలు సెప్పుర్రి:')
      .replace(/పొలంలో/g, 'చేనుల')
      .replace(/పొలాన్ని/g, 'చేనుని')
      .replace(/నీరు/g, 'నీళ్లు')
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
