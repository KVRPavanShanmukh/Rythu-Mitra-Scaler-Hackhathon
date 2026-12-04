/**
 * Full UI Translation Catalog for Rythu Mitra (English, Telugu, Tamil, Kannada, Malayalam).
 * Every screen label, error message, TTS/ASR notice, confirmation dialog, and tab label
 * resolves from this module based on the farmer's explicitly chosen language.
 */

import { getLanguageConfig, normalizeLanguageId } from './languageConfig.js';

export const UI_TRANSLATIONS = {
  en: {
    appName: 'Rythu Mitra',
    appTagline: "Your Crop's Friend Across South India",
    loading: 'Loading Rythu Mitra...',
    freeBadge: '100% Free Service — No password or external API key needed',

    navAria: 'Main sections',
    tabs: {
      speak: 'Speak',
      history: 'History',
      notes: 'Notes',
    },

    header: {
      switchFarmerTitle: 'Switch Farmer ID',
      changeRegionTitle: 'Change Language & Region',
      newConversation: 'New Chat',
      newConversationAria: 'Start a new conversation',
      languageSelectorLabel: 'Language',
      useLocationBtn: 'Use my location to suggest my language',
      locatingBtn: 'Checking region...',
      languageLockTitle: 'Language cannot be changed while logged in',
      languageLockMessage: (langName, stateName) =>
        `Why do you want to change the language? You belong to ${langName}${
          stateName ? ` (${stateName})` : ''
        }, so please continue in this language until your problem gets fixed. If not, please log out.`,
      languageLockContinueBtn: (langName) => `Continue in ${langName}`,
      languageLockLogoutBtn: 'Log Out',
    },

    locationPrompt: {
      askUseStateLanguage: (stateName, langNative) =>
        `We noticed that you may be in ${stateName}. Would you like to use ${langNative}?`,
      yesUseLanguage: (langNative) => `Yes, use ${langNative}`,
      noContinueEnglish: 'No, continue in English',
      chooseAnother: 'Choose another language',
      ambiguousTitle: (stateName) =>
        stateName
          ? `You seem to be near a multilingual/border area (${stateName}). Please choose the language you are most comfortable speaking.`
          : 'Could not clearly determine one regional language. Please choose your preferred language manually.',
      permissionDeniedNotice:
        'Location permission was declined. Continuing normally in English — you can select any language anytime.',
      unavailableNotice:
        'Location is unavailable on this device. Continuing normally in English — you can choose a language below.',
      privacyNote:
        'Optional: Approximate location is checked locally only when requested and exact GPS coordinates are never saved or sent.',
    },

    setup: {
      chooseLangHeading: 'Choose your preferred language',
      chooseLangSub:
        'Rythu Mitra starts in English by default. Pick your language or stay in English.',
      newFarmerTitle: 'Get a New Farmer ID',
      newFarmerDesc:
        'Receive a unique 5 or 6 digit ID stored in this browser to keep your questions and Notes saved.',
      createRandomBtn: 'Create Random Farmer ID',
      orCustomLabel: 'Or enter a custom 5–6 digit ID:',
      customPlaceholder: 'e.g. 48291',
      createBtn: 'Create',
      existingTitle: 'Already have a Farmer ID?',
      existingPlaceholder: 'Enter your 5 or 6 digit ID',
      openBtn: 'Open',
      reassignedNotice: (oldId, newId) =>
        `ID (${oldId}) was already assigned to another farmer, so a unique new ID ${newId} has been assigned to you.`,
      yourFarmerIdLabel: 'Your Farmer ID (please note it down):',
      regionHeading: 'Choose your regional farming vocabulary context',
      regionSub:
        'Optional regional vocabulary helps us understand local crop and pest words. (Neural voice uses standard regional pronunciation.)',
      continueBtn: 'Continue to Assistant',
      errors: {
        randomFailed: 'Could not generate a new Farmer ID.',
        registerFailed: 'Could not register this Farmer ID.',
        notFound: 'Verification failed. Please check your Farmer ID, security question, and answer.',
        verifyFailed: 'Verification failed. Please check your Farmer ID, security question, and answer.',
        lockedOut: (seconds) =>
          `Too many incorrect attempts. Please wait ${seconds} seconds before trying again.`,
        missingAnswer: 'Please choose a security question and enter an answer (minimum 2 characters).',
        saveRegionFailed: 'Could not save your region preference.',
        invalidPin: 'Please enter a valid 4-digit numeric PIN.',
        pinMismatch: 'PIN and Confirm PIN do not match.',
        pinReentryMismatch: 'Second security verification failed. Please re-enter the exact 4-digit PIN.',
      },
      pin: {
        farmerIdLabel: 'Your Farmer ID (5–6 digits)',
        generateRandomBtn: 'Random ID',
        createPinLabel: 'Create 4-digit PIN',
        createPinPlaceholder: '4 digits (e.g. 1234)',
        confirmPinLabel: 'Confirm 4-digit PIN',
        confirmPinPlaceholder: 'Confirm 4 digits',
        pinMismatchHint: 'PINs do not match.',
        pinMatchedHint: 'PINs match.',
        continueToSecondCheckBtn: 'Continue',
        secondCheckTitle: 'Second Security Check',
        secondCheckDesc: 'For extra security, please re-enter your 4-digit PIN again before saving your account.',
        reenterPinLabel: 'Re-enter 4-digit PIN',
        completeSignupBtn: 'Complete Registration',
        backBtn: 'Back',
        signupSuccessNotice: (rythuId) =>
          `Account created and secured! Your Farmer ID is ${rythuId}. Please log in below using your Farmer ID and 4-digit PIN.`,
        loginPinLabel: 'Enter your 4-digit PIN',
        loginPinPlaceholder: '4-digit PIN',
        loginBtn: 'Verify & Log In',
        forgotPinBtn: 'Forgot PIN? Recover with security question',
        resetPinTitle: 'Reset 4-digit PIN',
        newPinLabel: 'New 4-digit PIN',
        resetPinBtn: 'Save New PIN',
        resetPinSuccessNotice: 'Your 4-digit PIN has been updated. Please log in with your new PIN.',
        legacyBannerTitle: 'New 4-digit PIN login is available',
        legacyBannerDesc:
          'Earlier registered farmers do not have to switch right away, but we recommend setting up a 4-digit PIN for stronger and faster login.',
        legacySetupBtn: 'Set Up 4-digit PIN',
        legacyDismissBtn: 'Later',
        setupSuccessBanner: '4-digit PIN enabled! Next time, you can log in with your Farmer ID and 4-digit PIN.',
        cancelBtn: 'Cancel',
        legacyLoginToggleBtn: 'Registered without a PIN? Sign in with security question',
        usePinLoginBtn: 'Sign in with 4-digit PIN instead',
      },
      security: {
        questionLabel: 'Choose a personal security question',
        loginQuestionLabel: 'Your registered security question',
        selectQuestionLabel: 'Select the security question you registered with',
        answerLabel: 'Your personal answer',
        answerPlaceholder: 'e.g. Guntur or Paddy',
        loginAnswerPlaceholder: 'Enter your registered answer',
        rememberNote:
          'Important: Please remember this question and answer. You will need them every time you verify and open your Farmer ID.',
        localSecurityNote:
          'Note: Your answer is stored as a salted hash in this browser cache (not a remote server database).',
        sameScriptHint:
          'Answers are saved in the exact language/script you type (Telugu, English, etc.), not converted to the app language. Type the exact same language/script when logging in.',
        verifyBtn: 'Verify & Open',
        questions: {
          village: 'What is your village or hometown name?',
          first_crop: 'Which crop do you grow most often?',
          mother_name: "What is your mother's first name?",
          school: 'What was the name of your first school?',
        },
      },
    },

    welcome: {
      promptHeading: 'Ask about your crop issue or scheme in your language',
      promptHint:
        'Tap the mic, speak naturally, review your text, then confirm to send.',
    },

    mic: {
      start: 'Speak',
      stop: 'Stop',
      startAria: 'Start speaking',
      stopAria: 'Stop recording',
      listeningBadge: 'Listening continuously...',
      readyBadge: 'Microphone ready',
      processingBadge: 'Preparing response...',
      retryBtn: 'Try again',
      expectingLangLabel: (nativeName, locale) =>
        `Speech recognition language: ${nativeName} (${locale})`,
      districtClaimNote:
        'Voice input recognizes your selected language locale; local farming terms are understood via regional vocabulary.',
      speechPrivacyNote:
        'Voice input uses your browser’s speech recognition, which may process microphone audio through the browser’s speech service. Prefer not to use the mic? You can type below anytime.',
      errors: {
        PERMISSION_DENIED:
          'Microphone permission is needed. Please allow microphone access in your browser settings.',
        NO_SPEECH: 'No speech detected. Please speak clearly and try again.',
        UNCLEAR_SPEECH:
          'Background noise made the words unclear. Please try again from a quieter spot or type below.',
        UNSUPPORTED:
          'Speech recognition is not supported for this browser/locale. Please type your message below.',
        LOCALE_UNSUPPORTED:
          'This browser does not support voice recognition for the selected language. You can type below instead.',
        MIC_BUSY:
          'Microphone is currently busy. Please wait a moment and try again.',
        RECOGNITION_ERROR:
          'Could not recognize voice cleanly. Please try again or type below.',
        LOW_CONFIDENCE:
          'Background noise may have affected a few words. Please review and edit the text before confirming.',
      },
    },

    verifier: {
      listeningHint:
        'Listening... Your words appear here. Tap "Confirm & Send" when ready.',
      reviewHint: 'Review your question — edit if needed, then send.',
      placeholderListening:
        'Speak now... Recording stays active across short pauses.',
      inputAria: 'Review and edit your spoken question',
      nowSpeakingPrefix: 'Hearing now:',
      continuousNote:
        'Recording stays active until you pause/stop or tap Confirm & Send.',
      editNote:
        'Listen back with "Listen" or edit above before sending.',
      clearAndRetry: 'Clear & Speak Again',
      confirmAndSend: 'Confirm & Send',
    },

    fallbackInput: {
      toggleBtn: 'Or type instead',
      placeholder: 'Type your crop question or farming query here...',
      inputAria: 'Type your crop question',
      sendAria: 'Send message',
    },

    speaker: {
      listen: 'Listen',
      replay: 'Replay',
      stop: 'Stop',
      preparing: 'Preparing voice...',
      stopAria: 'Stop voice playback',
      speakingPrefix: (nativeName) => `Speaking in ${nativeName}...`,
    },

    tts: {
      UNSUPPORTED:
        'Voice playback is unavailable in this browser. Please read the advice shown above.',
      NO_REGIONAL_VOICE: (nativeName) =>
        `No ${nativeName} voice is available in this browser, and the neural voice server could not be reached. Please read the response on screen.`,
      FALLBACK_NOTICE: (nativeName) =>
        `Neural voice server is unreachable, using your browser's ${nativeName} voice instead (sound quality may be more robotic).`,
      AUTOPLAY_BLOCKED:
        'Browser blocked automatic audio playback. Tap "Listen" to hear the response.',
      PLAYBACK_FAILED:
        'Could not play audio right now. Please read the advice on screen.',
    },

    assistantView: {
      farmerLabel: 'You',
      assistantLabel: 'Rythu Mitra',
      chooseOptionHint:
        'Choose an answer below (or speak / type your reply):',
      officialLinksTitle: 'Official Websites & Reference Links:',
      saveToNotesBtn: 'Save to Notes',
      savedToNotesBtn: 'Saved in Notes',
      sidePanelTitle: 'Speak or Type Your Reply',
      sidePanelSub: 'Continuous recording until you verify and send',
      newChatBtn: 'New Conversation',
      languageBadge: (langName, regionLabel) =>
        regionLabel ? `${langName} • ${regionLabel}` : langName,
    },

    customQuestion: {
      title: 'Custom User Question',
      triggerBtn: 'Ask a Custom Question',
      closeBtn: 'Hide',
      hint: 'Have another question outside these options? Speak or type it manually to continue the chat.',
      speakBtn: 'Speak Question',
      stopSpeakBtn: 'Stop Speaking',
      placeholder: 'Type your custom question here...',
      inputAria: 'Type your custom question to continue the chat',
      sendBtn: 'Send Question',
      customBadge: 'Custom Question',
    },

    history: {
      title: 'Past Conversations',
      subtitle:
        'Review previous conversations in their original language or continue them anytime',
      clearAllBtn: 'Clear History',
      localNotice:
        'Note: Your Farmer ID, conversation history, and Notes are stored only in this browser on this device. Clearing browser storage will remove them.',
      emptyTitle: 'No saved conversations yet',
      emptyDesc:
        'Every question and answer session will be saved here automatically in the language it was held in.',
      speakNowBtn: 'Start Speaking Now',
      firstQuestionLabel: 'First question:',
      latestAnswerLabel: 'Latest response:',
      questionsCount: (count) => `${count} turns`,
      savedInNotes: 'In Notes',
      saveNote: 'Save Note',
      openBtn: 'Open',
      continueBtn: 'Continue',
      originalLangTag: (nativeName) => `Saved in ${nativeName}`,
      today: 'Today',
      yesterday: 'Yesterday',
      intents: {
        CROP_LOSS_COMPENSATION: 'Crop Loss Compensation / Relief',
        GOVERNMENT_SCHEMES: 'Government Schemes / Subsidies',
        CROP_DISEASE: 'Crop Pest & Disease Care',
        CROP_DIVERSIFICATION_AND_RISK_PLANNING: 'Next-Crop & Risk Planning',
        GENERAL_AGRICULTURE: 'General Farming Guidance',
      },
    },

    notes: {
      title: 'My Crop Notes',
      subtitle:
        'Save Rythu Mitra recommendations and your own field tasks here',
      localNotice:
        'Note: Notes are saved locally in this browser only. No cloud sync or external account is used.',
      addTitle: 'Write or dictate a new note',
      dictateStart: 'Dictate Note',
      dictateStop: 'Stop Recording',
      dictatingPrefix: 'Listening...',
      dictatingPrompt: 'Speak your note',
      placeholder: 'Example: Check drainage channels in paddy field tomorrow morning...',
      inputAria: 'New note details',
      saveBtn: 'Save Note',
      emptyTitle: 'No Notes Saved Yet',
      emptyDesc:
        'Tap "Save to Notes" inside any conversation or add a personal farm note above.',
      aiSource: 'Rythu Mitra Advice',
      farmerSource: 'My Farm Note',
      questionPrefix: 'Question:',
      saveEditBtn: 'Save',
      cancelBtn: 'Cancel',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      cropTags: ['Paddy', 'Chilli', 'Cotton', 'Groundnut', 'Maize', 'Other'],
    },

    review: {
      buttonLabel: 'Review',
      footerHint: 'Share your experience with all features & suggestions',
      modalTitle: 'Application Review',
      modalSubtitle:
        'You can review in any form — type manually in your own words in any language, or tap Speak to dictate.',
      closeAria: 'Close review form',
      writeTab: 'Write Review',
      pastTab: (count) => `Saved Reviews (${count})`,
      featureSectionTitle: 'How was your experience with each feature?',
      featureSectionHint:
        'Type manually (or speak) about the features you used in Rythu Mitra.',
      features: [
        {
          id: 'language_region',
          title: 'Language Selection, Location & Regional Terms',
          question:
            'How was your experience choosing your language, location suggestion, and regional farming words?',
          placeholder: 'Type your experience with languages and regional terms...',
        },
        {
          id: 'farmer_auth',
          title: 'Farmer ID, 4-Digit PIN & Login Security',
          question:
            'How was your experience creating or logging into your Farmer ID, 4-digit PIN, and security question?',
          placeholder: 'Type your experience with Farmer ID and PIN login...',
        },
        {
          id: 'voice_input_draft',
          title: 'Voice Speaking, Draft Verification & Typing',
          question:
            'How was your experience speaking with the mic, checking/editing your spoken draft, or typing questions?',
          placeholder: 'Type your experience with speaking, draft review, or typing...',
        },
        {
          id: 'voice_output',
          title: 'Voice Playback (Listen / Audio Quality)',
          question:
            'How was your experience listening to the spoken voice responses (clarity, speed, and pronunciation)?',
          placeholder: 'Type your experience with the voice playback...',
        },
        {
          id: 'agri_guidance',
          title: 'Crop Advice, Schemes, Risk Planning & Custom Questions',
          question:
            'How was your experience with crop disease care, compensation, government schemes, next-crop planning, and custom questions?',
          placeholder: 'Type your experience with the farming advice and custom questions...',
        },
        {
          id: 'history_notes',
          title: 'Past History & My Crop Notes',
          question:
            'How was your experience viewing/continuing Past History and saving, dictating, or editing Crop Notes?',
          placeholder: 'Type your experience with History and Notes...',
        },
      ],
      dictateBtn: 'Speak',
      stopDictateBtn: 'Stop',
      listeningHint: 'Listening...',
      ratingSectionTitle: 'Overall Rating (Out of 5)',
      ratingQuestion: 'How would you rate Rythu Mitra overall out of 5?',
      ratingValue: (score) => `${score} / 5`,
      ratingLabels: {
        1: 'Poor',
        2: 'Fair',
        3: 'Good',
        4: 'Very Good',
        5: 'Excellent',
      },
      improvementsTitle: 'Places That Need to Improve',
      improvementsQuestion:
        'Which places or parts of the application need improvement? Please type manually.',
      improvementsPlaceholder:
        'Type manually which screens, features, or steps need improvement...',
      suggestionsTitle: 'Your Suggestions',
      suggestionsQuestion:
        'Do you have any suggestions or new ideas for Rythu Mitra? Please type manually.',
      suggestionsPlaceholder:
        'Type your suggestions or ideas manually here...',
      manualOnlyNote:
        'Please type your honest feedback manually in your own words (no preset options).',
      validation: {
        missingRating: 'Please select a rating out of 5 stars before submitting.',
        missingFeedback:
          'Please type at least one feature experience, improvement area, or suggestion.',
      },
      submitBtn: 'Submit Review',
      cancelBtn: 'Cancel',
      successTitle: 'Thank you for your review!',
      successDesc:
        'Your detailed review and suggestions have been saved.',
      writeAnotherBtn: 'Write Another Review',
      viewSavedBtn: 'View Saved Reviews',
      doneBtn: 'Close',
      emptyPastTitle: 'No reviews submitted yet',
      emptyPastDesc:
        'Your submitted reviews, ratings out of 5, and manual suggestions will appear here.',
      farmerIdLabel: 'Farmer ID',
      ratingOutOfFive: 'Rating',
      improvementsLabel: 'Places needing improvement',
      suggestionsLabel: 'Suggestions',
    },
  },

  te: {
    appName: 'Rythu Mitra',
    appTagline: 'మీ పంటకు మీ స్నేహితుడు',
    loading: 'Rythu Mitra లోడ్ అవుతోంది...',
    freeBadge: '100% ఉచిత సేవ — లాగిన్ లేదా API కీ అవసరం లేదు',

    navAria: 'ప్రధాన విభాగాలు',
    tabs: {
      speak: 'మాట్లాడండి',
      history: 'పాత చరిత్ర',
      notes: 'నా నోట్స్',
    },

    header: {
      switchFarmerTitle: 'రైతు ఐడీ మార్చండి',
      changeRegionTitle: 'భాష & ప్రాంతం మార్చండి',
      newConversation: 'కొత్త సంభాషణ',
      newConversationAria: 'కొత్త సంభాషణ ప్రారంభించండి',
      languageSelectorLabel: 'భాష',
      useLocationBtn: 'నా ప్రాంతం బట్టి భాషను సూచించండి',
      locatingBtn: 'ప్రాంతం చూస్తున్నాము...',
      languageLockTitle: 'లాగిన్ అయి ఉన్నప్పుడు భాష మార్చలేరు',
      languageLockMessage: (langName, stateName) =>
        `మీరు భాషను ఎందుకు మార్చాలనుకుంటున్నారు? మీరు ${langName}${
          stateName ? ` (${stateName})` : ''
        } ప్రాంతానికి చెందినవారు కాబట్టి మీ సమస్య పరిష్కారమయ్యే వరకు ఇదే భాషలో కొనసాగండి. లేదంటే దయచేసి లాగ్ అవుట్ అవ్వండి.`,
      languageLockContinueBtn: (langName) => `${langName} లోనే కొనసాగండి`,
      languageLockLogoutBtn: 'లాగ్ అవుట్ అవ్వండి',
    },

    locationPrompt: {
      askUseStateLanguage: (stateName, langNative) =>
        `మీరు ${stateName} ప్రాంతంలో ఉన్నట్లు తెలుస్తోంది. మీరు ${langNative} భాషను వాడాలనుకుంటున్నారా?`,
      yesUseLanguage: (langNative) => `అవును, ${langNative} వాడండి`,
      noContinueEnglish: 'వద్దు, English లోనే కొనసాగండి',
      chooseAnother: 'వేరే భాష ఎంచుకోండి',
      ambiguousTitle: (stateName) =>
        stateName
          ? `మీరు బహుభాషా / సరిహద్దు ప్రాంతంలో (${stateName}) ఉన్నారు. దయచేసి మీకు అనువైన భాషను మీరే ఎంచుకోండి.`
          : 'ఒక భాషను ఖచ్చితంగా నిర్ణయించలేకపోయాము. దయచేసి మీ భాషను ఎంచుకోండి.',
      permissionDeniedNotice:
        'లొకేషన్ అనుమతి ఇవ్వలేదు. సమస్య లేదు — మీరు ఎప్పుడైనా పైనుండి భాష మార్చుకోవచ్చు.',
      unavailableNotice:
        'ఈ డివైజ్‌లో లొకేషన్ అందుబాటులో లేదు. మీరు కింద నుండి భాషను ఎంచుకోవచ్చు.',
      privacyNote:
        'ఐచ్ఛికం: మీరు అడిగినప్పుడు మాత్రమే రాష్ట్ర అంచనా కోసం చూస్తాము; ఖచ్చితమైన GPS కోఆర్డినేట్లను ఎక్కడా సేవ్ చేయము లేదా బయటకు పంపము.',
    },

    setup: {
      chooseLangHeading: 'మీ భాషను ఎంచుకోండి',
      chooseLangSub:
        'డిఫాల్ట్‌గా English ఉంటుంది. మీకు కావాలంటే తెలుగు లేదా ఇతర దక్షిణ భారత భాషను ఎంచుకోవచ్చు.',
      newFarmerTitle: 'కొత్త రైతు ఐడీ పొందండి',
      newFarmerDesc:
        'మీకు ప్రత్యేకమైన 5 లేదా 6 అంకెల ఐడీ ఇస్తాము. దీనితో మీ పాత ప్రశ్నలు, నోట్స్ ఇదే బ్రౌజర్‌లో భద్రంగా ఉంటాయి.',
      createRandomBtn: 'కొత్త ఐడీ తయారు చేయండి (Random ID)',
      orCustomLabel: 'లేదా మీకు నచ్చిన 5–6 అంకెల ఐడీ ఇవ్వండి:',
      customPlaceholder: 'ఉదా: 48291',
      createBtn: 'సృష్టించు',
      existingTitle: 'ఇప్పటికే మీ దగ్గర రైతు ఐడీ ఉందా?',
      existingPlaceholder: 'మీ 5 లేదా 6 అంకెల ఐడీ నమోదు చేయండి',
      openBtn: 'తెరవండి',
      reassignedNotice: (oldId, newId) =>
        `మీరు ఇచ్చిన ఐడీ (${oldId}) ఇప్పటికే వేరే రైతుకు ఉంది. అందుకే మీకు ప్రత్యేకమైన కొత్త ఐడీ ${newId} ఇవ్వబడింది.`,
      yourFarmerIdLabel: 'మీ రైతు ఐడీ (గుర్తుంచుకోండి):',
      regionHeading: 'మీ ప్రాంతం / తెలుగు యాసను ఎంచుకోండి',
      regionSub:
        'మీ స్థానిక పంట పదాలు అర్థం చేసుకోవడానికి మీ ప్రాంతం ఉపయోగపడుతుంది. (వాయిస్ మాత్రం స్పష్టమైన ప్రామాణిక తెలుగులో వస్తుంది.)',
      continueBtn: 'సహాయకుడిని ప్రారంభించండి',
      errors: {
        randomFailed: 'కొత్త ఐడీ తయారు చేయలేకపోయాము.',
        registerFailed: 'ఐడీ నమోదు చేయలేకపోయాము.',
        notFound: 'నిర్ధారణ విఫలమైంది. దయచేసి మీ రైతు ఐడీ, భద్రతా ప్రశ్న మరియు సమాధానాన్ని సరిచూసుకోండి.',
        verifyFailed: 'నిర్ధారణ విఫలమైంది. దయచేసి మీ రైతు ఐడీ, భద్రతా ప్రశ్న మరియు సమాధానాన్ని సరిచూసుకోండి.',
        lockedOut: (seconds) =>
          `ఎక్కువసార్లు తప్పు సమాధానం ఇచ్చారు. దయచేసి ${seconds} సెకన్లు వేచి ఉండి మళ్లీ ప్రయత్నించండి.`,
        missingAnswer: 'దయచేసి భద్రతా ప్రశ్నను ఎంచుకుని, కనీసం 2 అక్షరాల సమాధానం రాయండి.',
        saveRegionFailed: 'ప్రాంతం వివరాలు సేవ్ చేయలేకపోయాము.',
        invalidPin: 'దయచేసి సరైన 4 అంకెల పిన్ (PIN) నమోదు చేయండి.',
        pinMismatch: 'పిన్ మరియు నిర్ధారణ పిన్ ఒకేలా లేవు.',
        pinReentryMismatch: 'రెండవ భద్రతా నిర్ధారణ విఫలమైంది. దయచేసి అదే 4 అంకెల పిన్‌ను మళ్లీ నమోదు చేయండి.',
      },
      pin: {
        farmerIdLabel: 'మీ రైతు ఐడీ (5–6 అంకెలు)',
        generateRandomBtn: 'ర్యాండమ్ ఐడీ',
        createPinLabel: '4 అంకెల పిన్ (PIN) సృష్టించండి',
        createPinPlaceholder: '4 అంకెలు (ఉదా: 1234)',
        confirmPinLabel: '4 అంకెల పిన్ నిర్ధారించండి',
        confirmPinPlaceholder: 'మళ్లీ 4 అంకెలు',
        pinMismatchHint: 'పిన్ సరిపోలలేదు.',
        pinMatchedHint: 'పిన్ సరిపోయింది.',
        continueToSecondCheckBtn: 'కొనసాగండి',
        secondCheckTitle: 'రెండవ భద్రతా తనిఖీ',
        secondCheckDesc: 'అదనపు భద్రత కోసం, మీ ఖాతా సేవ్ చేసే ముందు దయచేసి మీ 4 అంకెల పిన్‌ను మళ్లీ నమోదు చేయండి.',
        reenterPinLabel: '4 అంకెల పిన్ మళ్లీ నమోదు చేయండి',
        completeSignupBtn: 'నమోదు పూర్తి చేయండి',
        backBtn: 'వెనుకకు',
        signupSuccessNotice: (rythuId) =>
          `ఖాతా సృష్టించబడి భద్రపరచబడింది! మీ రైతు ఐడీ ${rythuId}. దయచేసి క్రింద మీ రైతు ఐడీ మరియు 4 అంకెల పిన్‌తో లాగిన్ అవ్వండి.`,
        loginPinLabel: 'మీ 4 అంకెల పిన్ నమోదు చేయండి',
        loginPinPlaceholder: '4 అంకెల పిన్',
        loginBtn: 'నిర్ధారించి లాగిన్ అవ్వండి',
        forgotPinBtn: 'పిన్ మర్చిపోయారా? భద్రతా ప్రశ్నతో మార్చుకోండి',
        resetPinTitle: '4 అంకెల పిన్ మార్చుకోండి',
        newPinLabel: 'కొత్త 4 అంకెల పిన్',
        resetPinBtn: 'కొత్త పిన్ సేవ్ చేయండి',
        resetPinSuccessNotice: 'మీ 4 అంకెల పిన్ మార్చబడింది. దయచేసి కొత్త పిన్‌తో లాగిన్ అవ్వండి.',
        legacyBannerTitle: 'కొత్త 4 అంకెల పిన్ లాగిన్ అందుబాటులో ఉంది',
        legacyBannerDesc:
          'ముందుగా నమోదు చేసుకున్న రైతులకు ఇది తప్పనిసరి కాదు, కానీ సురక్షితమైన మరియు వేగవంతమైన లాగిన్ కోసం 4 అంకెల పిన్ సెట్ చేసుకోవాలని సూచిస్తున్నాము.',
        legacySetupBtn: '4 అంకెల పిన్ సెట్ చేయండి',
        legacyDismissBtn: 'తర్వాత',
        setupSuccessBanner: '4 అంకెల పిన్ సక్రియం అయింది! తర్వాతి సారి మీరు మీ రైతు ఐడీ మరియు 4 అంకెల పిన్‌తో లాగిన్ అవ్వవచ్చు.',
        cancelBtn: 'రద్దు చేయండి',
        legacyLoginToggleBtn: 'పిన్ లేని పాత ఖాతా? భద్రతా ప్రశ్నతో లాగిన్ అవ్వండి',
        usePinLoginBtn: 'బదులుగా 4 అంకెల పిన్‌తో లాగిన్ అవ్వండి',
      },
      security: {
        questionLabel: 'మీ భద్రతా ప్రశ్నను ఎంచుకోండి',
        loginQuestionLabel: 'మీరు ఎంచుకున్న భద్రతా ప్రశ్న',
        selectQuestionLabel: 'మీరు నమోదు చేసిన భద్రతా ప్రశ్నను ఎంచుకోండి',
        answerLabel: 'మీ వ్యక్తిగత సమాధానం',
        answerPlaceholder: 'ఉదా: గుంటూరు లేదా వరి',
        loginAnswerPlaceholder: 'మీరు ఇచ్చిన సమాధానం రాయండి',
        rememberNote:
          'ముఖ్య గమనిక: మీరు ఇచ్చిన ప్రశ్న మరియు సమాధానాన్ని తప్పకుండా గుర్తుంచుకోండి. తర్వాత ఖాతా తెరవాలంటే ఇవి అవసరం.',
        localSecurityNote:
          'గమనిక: మీ సమాధానం సాధారణ అక్షరాల్లో కాకుండా సురక్షిత హాష్‌గా ఇదే బ్రౌజర్‌లో భద్రపరచబడుతుంది.',
        sameScriptHint:
          'మీరు తెలుగు లేదా English ఏ భాషలో సమాధానం టైప్ చేస్తే అదే భాషలో సేవ్ అవుతుంది (యాప్ భాషలోకి మారదు). మళ్లీ లాగిన్ అయ్యేటప్పుడు కూడా అదే భాషలో సమాధానం రాయండి.',
        verifyBtn: 'నిర్ధారించి తెరవండి',
        questions: {
          village: 'మీ గ్రామం లేదా ఊరి పేరు ఏమిటి?',
          first_crop: 'మీరు ఎక్కువగా వేసే పంట ఏది?',
          mother_name: 'మీ అమ్మగారి పేరు ఏమిటి?',
          school: 'మీ మొదటి పాఠశాల పేరు ఏమిటి?',
        },
      },
    },

    welcome: {
      promptHeading: 'మీ పంట సమస్యను తెలుగులో చెప్పండి',
      promptHint:
        'మైక్ నొక్కి మాట్లాడండి, వాక్యాన్ని సరిచూసి “నిర్ధారించి పంపండి” నొక్కండి.',
    },

    mic: {
      start: 'మాట్లాడండి',
      stop: 'ఆపండి',
      startAria: 'మాట్లాడండి',
      stopAria: 'రికార్డింగ్ ఆపండి',
      listeningBadge: 'వింటున్నాను...',
      readyBadge: 'మైక్రోఫోన్ సిద్ధంగా ఉంది',
      processingBadge: 'సమాధానం సిద్ధం చేస్తున్నాను...',
      retryBtn: 'మళ్లీ ప్రయత్నించండి',
      expectingLangLabel: (nativeName, locale) =>
        `వాయిస్ గుర్తింపు భాష: ${nativeName} (${locale})`,
      districtClaimNote:
        'బ్రౌజర్ వాయిస్ గుర్తింపు భాష స్థాయిలో (${locale}) పనిచేస్తుంది; యాస పదాలు ప్రత్యేక పదకోశంతో అర్థం చేసుకుంటాము.',
      speechPrivacyNote:
        'వాయిస్ ఇన్‌పుట్ మీ బ్రౌజర్ స్పీచ్ రికగ్నిషన్‌ను ఉపయోగిస్తుంది; ఇది మీ మైక్రోఫోన్ ఆడియోను బ్రౌజర్ స్పీచ్ సర్వీస్ ద్వారా ప్రాసెస్ చేయవచ్చు. మైక్ వద్దనుకుంటే ఎప్పుడైనా క్రింద టైప్ చేయవచ్చు.',
      errors: {
        PERMISSION_DENIED:
          'మైక్రోఫోన్ అనుమతి ఇవ్వండి. మీ బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి.',
        NO_SPEECH: 'మీ మాటలు వినిపించలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
        UNCLEAR_SPEECH:
          'శబ్దం వల్ల మాట స్పష్టంగా అర్థం కాలేదు. నిశ్శబ్దంగా ఉన్న చోట నుండి మళ్లీ ప్రయత్నించండి.',
        UNSUPPORTED:
          'మీ బ్రౌజర్‌లో వాయిస్ సపోర్ట్ అందుబాటులో లేదు. దయచేసి టైప్ చేసి పంపండి.',
        LOCALE_UNSUPPORTED:
          'ఈ బ్రౌజర్ ఎంచుకున్న భాష వాయిస్ గుర్తింపుకు సహకరించడం లేదు. దయచేసి టైప్ చేయండి.',
        MIC_BUSY:
          'మైక్రోఫోన్ ప్రస్తుతం ఉపయోగంలో ఉంది. కొద్దిసేపటి తర్వాత ప్రయత్నించండి.',
        RECOGNITION_ERROR:
          'వాయిస్ గుర్తించడంలో సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.',
        LOW_CONFIDENCE:
          'చుట్టుపక్కల శబ్దం వల్ల కొన్ని మాటలు స్పష్టంగా లేకపోవచ్చు. కింద ఉన్న వాక్యాన్ని సరిచూసి అవసరమైతే మార్చండి.',
      },
    },

    verifier: {
      listeningHint:
        'వింటున్నాను... మీరు మాట్లాడినది ఇక్కడ వస్తుంది. పూర్తయ్యాక “నిర్ధారించి పంపండి” నొక్కండి',
      reviewHint: 'సరిచూసుకోండి — అవసరమైతే మార్చి పంపండి',
      placeholderListening:
        'తెలుగులో మాట్లాడండి... మీరు చెప్పిన వాక్యం ఇక్కడ సిద్ధమవుతుంది.',
      inputAria: 'మీరు చెప్పిన మాటను సరిచూసుకోండి',
      nowSpeakingPrefix: 'ఇప్పుడు మాట్లాడుతున్నది:',
      continuousNote:
        'మీరు ఆగినా రికార్డింగ్ ఆగదు. మాట సరిగ్గా ఉంటే “నిర్ధారించి పంపండి” నొక్కండి.',
      editNote:
        'మాట సరైనదో లేదో “వినండి” నొక్కి విని చూడండి. సరిగ్గా ఉంటే “నిర్ధారించి పంపండి” నొక్కండి.',
      clearAndRetry: 'చెరిపి మళ్లీ చెప్పు',
      confirmAndSend: 'నిర్ధారించి పంపండి',
    },

    fallbackInput: {
      toggleBtn: 'లేదా టైప్ చేయండి',
      placeholder: 'మీ పంట సమస్యను ఇక్కడ టైప్ చేయండి...',
      inputAria: 'మీ పంట సమస్యను టైప్ చేయండి',
      sendAria: 'పంపండి',
    },

    speaker: {
      listen: 'వినండి',
      replay: 'మళ్లీ వినండి',
      stop: 'ఆపండి',
      preparing: 'సిద్ధమవుతోంది...',
      stopAria: 'మాటను ఆపండి',
      speakingPrefix: (nativeName) => `${nativeName}లో వినిపిస్తోంది...`,
    },

    tts: {
      UNSUPPORTED:
        'ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి పై సలహాను చదవండి.',
      NO_REGIONAL_VOICE: (nativeName) =>
        `మీ బ్రౌజర్‌లో ${nativeName} వాయిస్ లేదు, న్యూరల్ వాయిస్ సర్వర్ కూడా అందలేదు. దయచేసి తెరపై ఉన్న సమాధానాన్ని చదవండి.`,
      FALLBACK_NOTICE: (nativeName) =>
        `సహజ ${nativeName} వాయిస్ సర్వర్ అందుబాటులో లేకపోవడంతో బ్రౌజర్ సాధారణ వాయిస్ వాడుతున్నాము.`,
      AUTOPLAY_BLOCKED:
        'ఆటోమేటిక్ వాయిస్‌ను బ్రౌజర్ నిలిపింది. వినడానికి “వినండి” బటన్ నొక్కండి.',
      PLAYBACK_FAILED:
        'వాయిస్ ప్లే చేయలేకపోయాము. దయచేసి పై సలహాను చదవండి.',
    },

    assistantView: {
      farmerLabel: 'మీరు',
      assistantLabel: 'రైతు మిత్ర',
      chooseOptionHint: 'సమాధానం ఎంచుకోండి (లేదా మాట్లాడి / టైప్ చేసి చెప్పండి):',
      officialLinksTitle: 'అధికారిక వెబ్సైట్లు మరియు సమాచార లింకులు:',
      saveToNotesBtn: 'నోట్స్లో సేవ్ చేయండి',
      savedToNotesBtn: 'నోట్స్లో సేవ్ అయింది',
      sidePanelTitle: 'మాట్లాడి లేదా టైప్ చేసి సమాధానం చెప్పండి',
      sidePanelSub: 'రికార్డింగ్ మీ నిర్ణయం వరకు కొనసాగుతుంది',
      newChatBtn: 'కొత్త సంభాషణ',
      languageBadge: (langName, regionLabel) =>
        regionLabel ? `${langName} • ${regionLabel}` : langName,
    },

    customQuestion: {
      title: 'స్వంత ప్రశ్న (Custom Question)',
      triggerBtn: 'వేరే ప్రశ్న అడగండి',
      closeBtn: 'మూసివేయండి',
      hint: 'ఈ ఆప్షన్లు కాకుండా వేరే సందేహం ఉంటే, మాట్లాడి లేదా టైప్ చేసి ఈ సంభాషణలో అడగండి.',
      speakBtn: 'మాట్లాడి అడగండి',
      stopSpeakBtn: 'మాట్లాడటం ఆపండి',
      placeholder: 'మీ స్వంత ప్రశ్నను ఇక్కడ టైప్ చేయండి...',
      inputAria: 'సంభాషణ కొనసాగించడానికి మీ స్వంత ప్రశ్నను టైప్ చేయండి',
      sendBtn: 'ప్రశ్న పంపండి',
      customBadge: 'మీ స్వంత ప్రశ్న',
    },

    history: {
      title: 'పాత సంభాషణల చరిత్ర',
      subtitle:
        'మీ పాత సంభాషణలను వాటి అసలు భాషలోనే చూసి, మళ్లీ తెరిచి కొనసాగించవచ్చు',
      clearAllBtn: 'చరిత్ర తొలగించు',
      localNotice:
        'గమనిక: మీ రైతు ఐడీ, పాత సంభాషణలు మరియు నోట్స్ ఈ బ్రౌజర్‌లో మాత్రమే భద్రపరచబడతాయి.',
      emptyTitle: 'ఇంకా పాత చరిత్ర లేదు',
      emptyDesc:
        'మీరు అడిగిన ప్రతి సంభాషణ ఇక్కడ భద్రపరచబడుతుంది.',
      speakNowBtn: 'ఇప్పుడే మాట్లాడండి',
      firstQuestionLabel: 'మొదటి ప్రశ్న:',
      latestAnswerLabel: 'చివరి సమాధానం:',
      questionsCount: (count) => `${count} ప్రశ్నలు`,
      savedInNotes: 'నోట్స్లో ఉంది',
      saveNote: 'నోట్ చేసుకోండి',
      openBtn: 'తెరవండి',
      continueBtn: 'కొనసాగించండి',
      originalLangTag: (nativeName) => `${nativeName}లో భద్రపరిచాము`,
      today: 'ఈ రోజు',
      yesterday: 'నిన్న',
      intents: {
        CROP_LOSS_COMPENSATION: 'పంట నష్టపరిహారం / సహాయం',
        GOVERNMENT_SCHEMES: 'ప్రభుత్వ పథకాలు / సబ్సిడీ',
        CROP_DISEASE: 'పంట సమస్య / సస్యరక్షణ',
        CROP_DIVERSIFICATION_AND_RISK_PLANNING: 'ప్రత్యామ్నాయ పంట & భవిష్యత్తు జాగ్రత్తలు',
        GENERAL_AGRICULTURE: 'సాధారణ వ్యవసాయ సలహా',
      },
    },

    notes: {
      title: 'నా పంట నోట్స్',
      subtitle:
        'రైతు మిత్ర చెప్పిన సలహాలు మరియు మీ పొలం పనుల వివరాలను ఇక్కడ భద్రపరచుకోండి',
      localNotice:
        'గమనిక: మీ నోట్స్ ఈ బ్రౌజర్ మరియు డివైజ్‌లో మాత్రమే సేవ్ అవుతాయి.',
      addTitle: 'కొత్త నోట్ రాయండి లేదా మాట్లాడండి',
      dictateStart: 'మాట్లాడి నోట్ రాయండి',
      dictateStop: 'రికార్డింగ్ ఆపండి',
      dictatingPrefix: 'వింటున్నాను...',
      dictatingPrompt: 'మీ నోట్ చెప్పండి',
      placeholder: 'ఉదాహరణ: రేపు ఉదయం పొలంలో నీటి కాలువలు సరిచేయాలి...',
      inputAria: 'కొత్త నోట్ వివరాలు',
      saveBtn: 'నోట్ సేవ్ చేయండి',
      emptyTitle: 'ఇంకా నోట్స్ ఏమీ సేవ్ చేయలేదు',
      emptyDesc:
        'సలహాపై ఉన్న “నోట్స్‌లో సేవ్ చేయండి” బటన్ నొక్కండి లేదా పైన కొత్త నోట్ రాయండి.',
      aiSource: 'రైతు మిత్ర సలహా',
      farmerSource: 'నా స్వంత నోట్',
      questionPrefix: 'ప్రశ్న:',
      saveEditBtn: 'సేవ్ చేయండి',
      cancelBtn: 'రద్దు',
      editBtn: 'సవరించు',
      deleteBtn: 'తొలగించు',
      cropTags: ['వరి', 'మిర్చి', 'పత్తి', 'వేరుశనగ', 'మొక్కజొన్న', 'ఇతర'],
    },

    review: {
      buttonLabel: 'సమీక్ష (Review)',
      footerHint: 'అన్ని ఫీచర్లపై మీ అనుభవం మరియు సూచనలను పంచుకోండి',
      modalTitle: 'యాప్ సమీక్ష (Review)',
      modalSubtitle:
        'మీరు ఏ రూపంలోనైనా సమీక్ష ఇవ్వవచ్చు — ఏ భాషలోనైనా మీ స్వంత మాటల్లో టైప్ చేయండి లేదా మాట్లాడి నమోదు చేయండి.',
      closeAria: 'సమీక్ష ఫారం మూసివేయండి',
      writeTab: 'సమీక్ష రాయండి',
      pastTab: (count) => `సేవ్ చేసిన సమీక్షలు (${count})`,
      featureSectionTitle: 'ప్రతి ఫీచర్‌తో మీ అనుభవం ఎలా ఉంది?',
      featureSectionHint:
        'Rythu Mitra లో మీరు వాడిన ఫీచర్ల గురించి మీరే స్వయంగా టైప్ చేయండి (లేదా మాట్లాడండి).',
      features: [
        {
          id: 'language_region',
          title: 'భాష ఎంపిక, ప్రాంత సూచన & స్థానిక పదాలు',
          question:
            'భాషను ఎంచుకోవడం, లొకేషన్ సూచన మరియు స్థానిక వ్యవసాయ పదాలతో మీ అనుభవం ఎలా ఉంది?',
          placeholder: 'భాష మరియు ప్రాంతీయ పదాలతో మీ అనుభవాన్ని టైప్ చేయండి...',
        },
        {
          id: 'farmer_auth',
          title: 'రైతు ఐడీ, 4-అంకెల పిన్ & లాగిన్ భద్రత',
          question:
            'రైతు ఐడీ సృష్టించడం లేదా లాగిన్ అవ్వడం, 4-అంకెల పిన్ మరియు భద్రతా ప్రశ్నతో మీ అనుభవం ఎలా ఉంది?',
          placeholder: 'రైతు ఐడీ మరియు పిన్ లాగిన్ అనుభవాన్ని టైప్ చేయండి...',
        },
        {
          id: 'voice_input_draft',
          title: 'వాయిస్ మాట్లాడటం, డ్రాఫ్ట్ సవరణ & టైపింగ్',
          question:
            'మైక్‌తో మాట్లాడటం, మాట్లాడిన టెక్స్ట్‌ను సరిచూసి సవరించడం లేదా ప్రశ్నలు టైప్ చేయడంతో మీ అనుభవం ఎలా ఉంది?',
          placeholder: 'మాట్లాడటం, డ్రాఫ్ట్ సరిచూడటం లేదా టైపింగ్ అనుభవాన్ని టైప్ చేయండి...',
        },
        {
          id: 'voice_output',
          title: 'వాయిస్ ప్లేబ్యాక్ (వినండి / ఆడియో నాణ్యత)',
          question:
            'యాప్ చెప్పే సమాధానాలను వినడం (స్పష్టత, వేగం మరియు భాష ఉచ్చారణ) ఎలా అనిపించింది?',
          placeholder: 'వాయిస్ వినడం గురించి మీ అనుభవాన్ని టైప్ చేయండి...',
        },
        {
          id: 'agri_guidance',
          title: 'పంట సలహాలు, పథకాలు, ప్రణాళిక & స్వంత ప్రశ్నలు',
          question:
            'పంట తెగులు నివారణ, నష్టపరిహారం, ప్రభుత్వ పథకాలు, తదుపరి పంట ప్రణాళిక మరియు స్వంత ప్రశ్నలతో మీ అనుభవం ఎలా ఉంది?',
          placeholder: 'వ్యవసాయ సలహాలు మరియు స్వంత ప్రశ్నలతో మీ అనుభవాన్ని టైప్ చేయండి...',
        },
        {
          id: 'history_notes',
          title: 'పాత చరిత్ర (History) & నా పంట నోట్స్',
          question:
            'పాత సంభాషణలను చూడటం/కొనసాగించడం మరియు నోట్స్ సేవ్ చేయడం, మాట్లాడి లేదా టైప్ చేసి సవరించడంతో మీ అనుభవం ఎలా ఉంది?',
          placeholder: 'చరిత్ర మరియు నోట్స్ ఫీచర్లపై మీ అనుభవాన్ని టైప్ చేయండి...',
        },
      ],
      dictateBtn: 'మాట్లాడండి',
      stopDictateBtn: 'ఆపండి',
      listeningHint: 'వింటున్నాను...',
      ratingSectionTitle: 'మొత్తం రేటింగ్ (5 లో)',
      ratingQuestion: 'Rythu Mitra యాప్‌కు 5 లో మీ రేటింగ్ ఎంత ఇస్తారు?',
      ratingValue: (score) => `${score} / 5`,
      ratingLabels: {
        1: 'బాలేదు',
        2: 'పర్వాలేదు',
        3: 'బాగుంది',
        4: 'చాలా బాగుంది',
        5: 'అద్భుతం',
      },
      improvementsTitle: 'మెరుగుపరచాల్సిన అంశాలు / ప్రదేశాలు',
      improvementsQuestion:
        'యాప్‌లో ఏ భాగాలు లేదా ఫీచర్లు మెరుగుపరచాలని మీరు భావిస్తున్నారు? దయచేసి స్వయంగా టైప్ చేయండి.',
      improvementsPlaceholder:
        'మెరుగుపరచాల్సిన స్క్రీన్లు, ఫీచర్లు లేదా దశలను స్వయంగా టైప్ చేయండి...',
      suggestionsTitle: 'మీ సూచనలు',
      suggestionsQuestion:
        'Rythu Mitra కోసం మీ దగ్గర ఏవైనా సూచనలు లేదా కొత్త ఆలోచనలు ఉన్నాయా? దయచేసి స్వయంగా టైప్ చేయండి.',
      suggestionsPlaceholder:
        'మీ సూచనలు లేదా ఆలోచనలను ఇక్కడ స్వయంగా టైప్ చేయండి...',
      manualOnlyNote:
        'దయచేసి మీ అభిప్రాయాన్ని స్వయంగా మీ మాటల్లో టైప్ చేయండి (ఇవి సిద్ధం చేసిన ఆప్షన్లు కావు).',
      validation: {
        missingRating: 'సమర్పించే ముందు దయచేసి 5 నక్షత్రాలలో రేటింగ్ ఎంచుకోండి.',
        missingFeedback:
          'దయచేసి కనీసం ఒక ఫీచర్ అనుభవం, మెరుగుపరచాల్సిన అంశం లేదా సూచనను టైప్ చేయండి.',
      },
      submitBtn: 'సమీక్ష సమర్పించండి',
      cancelBtn: 'రద్దు',
      successTitle: 'మీ సమీక్షకు ధన్యవాదాలు!',
      successDesc: 'మీ వివరమైన సమీక్ష మరియు సూచనలు భద్రపరచబడ్డాయి.',
      writeAnotherBtn: 'మరో సమీక్ష రాయండి',
      viewSavedBtn: 'సేవ్ చేసిన సమీక్షలు చూడండి',
      doneBtn: 'మూసివేయండి',
      emptyPastTitle: 'ఇంకా సమీక్షలు ఏమీ లేవు',
      emptyPastDesc:
        'మీరు సమర్పించిన సమీక్షలు, 5 లో రేటింగ్ మరియు సూచనలు ఇక్కడ కనిపిస్తాయి.',
      farmerIdLabel: 'రైతు ఐడీ',
      ratingOutOfFive: 'రేటింగ్',
      improvementsLabel: 'మెరుగుపరచాల్సిన అంశాలు',
      suggestionsLabel: 'సూచనలు',
    },
  },

  ta: {
    appName: 'Rythu Mitra',
    appTagline: 'உங்கள் பயிருக்கு உற்ற நண்பன்',
    loading: 'Rythu Mitra திறக்கிறது...',
    freeBadge: '100% இலவச சேவை — உள்நுழைவு அல்லது API சாவி தேவையில்லை',

    navAria: 'முக்கிய பிரிவுகள்',
    tabs: {
      speak: 'பேசவும்',
      history: 'வரலாறு',
      notes: 'குறிப்புகள்',
    },

    header: {
      switchFarmerTitle: 'விவசாயி எண் மாற்றவும்',
      changeRegionTitle: 'மொழி & பகுதி மாற்றவும்',
      newConversation: 'புதிய உரையாடல்',
      newConversationAria: 'புதிய உரையாடலைத் தொடங்கவும்',
      languageSelectorLabel: 'மொழி',
      useLocationBtn: 'என் பகுதிக்கேற்ற மொழியைப் பரிந்துரைக்கவும்',
      locatingBtn: 'பகுதியை சரிபார்க்கிறது...',
      languageLockTitle: 'உள்நுழைந்திருக்கும்போது மொழியை மாற்ற முடியாது',
      languageLockMessage: (langName, stateName) =>
        `நீங்கள் ஏன் மொழியை மாற்ற விரும்புகிறீர்கள்? நீங்கள் ${langName}${
          stateName ? ` (${stateName})` : ''
        } பகுதியைச் சேர்ந்தவர்; எனவே உங்கள் பிரச்சனை தீரும் வரை இதே மொழியில் தொடரவும். இல்லையெனில் தயவுசெய்து வெளியேறவும் (Log Out).`,
      languageLockContinueBtn: (langName) => `${langName} மொழியிலேயே தொடரவும்`,
      languageLockLogoutBtn: 'வெளியேறு (Log Out)',
    },

    locationPrompt: {
      askUseStateLanguage: (stateName, langNative) =>
        `நீங்கள் ${stateName} பகுதியில் இருப்பதாகத் தெரிகிறது. ${langNative} மொழியைப் பயன்படுத்த விரும்புகிறீர்களா?`,
      yesUseLanguage: (langNative) => `ஆம், ${langNative} பயன்படுத்து`,
      noContinueEnglish: 'வேண்டாம், English-ல் தொடரவும்',
      chooseAnother: 'வேறு மொழியைத் தேர்ந்தெடு',
      ambiguousTitle: (stateName) =>
        stateName
          ? `நீங்கள் பல மொழிப் பகுதியில் (${stateName}) உள்ளீர்கள். தயவுசெய்து உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும்.`
          : 'உங்கள் பகுதியின் மொழியை உறுதியாக அறிய முடியவில்லை. கீழே மொழியைத் தேர்ந்தெடுக்கவும்.',
      permissionDeniedNotice:
        'இருப்பிட அனுமதி மறுக்கப்பட்டது. நீங்கள் எப்போது வேண்டுமானாலும் மேலிருந்து மொழியைத் தேர்ந்தெடுக்கலாம்.',
      unavailableNotice:
        'இந்த சாதனத்தில் இருப்பிடம் கிடைக்கவில்லை. கீழே உங்கள் மொழியைத் தேர்ந்தெடுக்கலாம்.',
      privacyNote:
        'விருப்பத்தேர்வு: நீங்கள் கேட்கும்போது மட்டுமே மாநிலத்தை அறிய உதவும்; துல்லியமான GPS எண்கள் சேமிக்கப்படாது.',
    },

    setup: {
      chooseLangHeading: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
      chooseLangSub:
        'இயல்பாக English-ல் தொடங்கும். நீங்கள் எப்போது வேண்டுமானாலும் தமிழ் அல்லது பிற மொழியைத் தேர்ந்தெடுக்கலாம்.',
      newFarmerTitle: 'புதிய விவசாயி எண் (Farmer ID) பெறுங்கள்',
      newFarmerDesc:
        'உங்கள் கேள்விகளையும் குறிப்புகளையும் இந்த உலாவியில் சேமிக்க 5 அல்லது 6 இலக்க எண் வழங்கப்படும்.',
      createRandomBtn: 'புதிய எண் உருவாக்கு (Random ID)',
      orCustomLabel: 'அல்லது உங்கள் விருப்பமான 5–6 இலக்க எண்ணை உள்ளிடவும்:',
      customPlaceholder: 'உ-ம்: 48291',
      createBtn: 'உருவாக்கு',
      existingTitle: 'ஏற்கனவே விவசாயி எண் உள்ளதா?',
      existingPlaceholder: 'உங்கள் 5 அல்லது 6 இலக்க எண்',
      openBtn: 'திற',
      reassignedNotice: (oldId, newId) =>
        `நீங்கள் கொடுத்த எண் (${oldId}) ஏற்கனவே பயன்பாட்டில் உள்ளது. எனவே தனித்துவமான புதிய எண் ${newId} வழங்கப்பட்டுள்ளது.`,
      yourFarmerIdLabel: 'உங்கள் விவசாயி எண் (குறித்துக்கொள்ளவும்):',
      regionHeading: 'உங்கள் பகுதி / வட்டார விவசாயச் சொற்களைத் தேர்ந்தெடுக்கவும்',
      regionSub:
        'வட்டார விவசாயச் சொற்களைப் புரிந்துகொள்ள இது உதவும். (குரல் வெளியீடு நிலையான இந்தியத் தமிழில் ஒலிக்கும்.)',
      continueBtn: 'உதவியாளரைத் தொடங்கு',
      errors: {
        randomFailed: 'புதிய எண் உருவாக்க முடியவில்லை.',
        registerFailed: 'இந்த எண்ணைப் பதிவு செய்ய முடியவில்லை.',
        notFound: 'சரிபார்ப்பு தோல்வியடைந்தது. விவசாயி எண், பாதுகாப்பு கேள்வி மற்றும் பதிலைச் சரிபார்க்கவும்.',
        verifyFailed: 'சரிபார்ப்பு தோல்வியடைந்தது. விவசாயி எண், பாதுகாப்பு கேள்வி மற்றும் பதிலைச் சரிபார்க்கவும்.',
        lockedOut: (seconds) =>
          `பலமுறை தவறான பதில் அளிக்கப்பட்டது. தயவுசெய்து ${seconds} வினாடிகள் கழித்து முயற்சிக்கவும்.`,
        missingAnswer: 'தயவுசெய்து பாதுகாப்பு கேள்வியைத் தேர்ந்தெடுத்து குறைந்தது 2 எழுத்துகள் பதில் எழுதவும்.',
        saveRegionFailed: 'பகுதி விவரத்தை சேமிக்க முடியவில்லை.',
        invalidPin: 'சரியான 4 இலக்க எண் PIN ஐ உள்ளிடவும்.',
        pinMismatch: 'PIN மற்றும் உறுதிப்படுத்தும் PIN பொருந்தவில்லை.',
        pinReentryMismatch: 'இரண்டாவது பாதுகாப்பு சரிபார்ப்பு தோல்வியடைந்தது. அதே 4 இலக்க PIN ஐ மீண்டும் உள்ளிடவும்.',
      },
      pin: {
        farmerIdLabel: 'உங்கள் விவசாயி எண் (5–6 இலக்கங்கள்)',
        generateRandomBtn: 'புதிய எண்',
        createPinLabel: '4 இலக்க PIN உருவாக்கவும்',
        createPinPlaceholder: '4 இலக்கங்கள் (உ-ம்: 1234)',
        confirmPinLabel: '4 இலக்க PIN உறுதிப்படுத்தவும்',
        confirmPinPlaceholder: 'மீண்டும் 4 இலக்கங்கள்',
        pinMismatchHint: 'PIN பொருந்தவில்லை.',
        pinMatchedHint: 'PIN பொருந்தியது.',
        continueToSecondCheckBtn: 'தொடரவும்',
        secondCheckTitle: 'இரண்டாவது பாதுகாப்பு சரிபார்ப்பு',
        secondCheckDesc: 'கூடுதல் பாதுகாப்பிற்காக, கணக்கைச் சேமிக்கும் முன் உங்கள் 4 இலக்க PIN ஐ மீண்டும் உள்ளிடவும்.',
        reenterPinLabel: '4 இலக்க PIN ஐ மீண்டும் உள்ளிடவும்',
        completeSignupBtn: 'பதிவை முடி',
        backBtn: 'பின்செல்',
        signupSuccessNotice: (rythuId) =>
          `கணக்கு பாதுகாப்பாக உருவாக்கப்பட்டது! உங்கள் விவசாயி எண் ${rythuId}. கீழே உங்கள் விவசாயி எண் மற்றும் 4 இலக்க PIN உடன் உள்நுழையவும்.`,
        loginPinLabel: 'உங்கள் 4 இலக்க PIN ஐ உள்ளிடவும்',
        loginPinPlaceholder: '4 இலக்க PIN',
        loginBtn: 'சரிபார்த்து உள்நுழைக',
        forgotPinBtn: 'PIN மறந்துவிட்டதா? பாதுகாப்பு கேள்வி மூலம் மீட்டமைக்கவும்',
        resetPinTitle: '4 இலக்க PIN மீட்டமைப்பு',
        newPinLabel: 'புதிய 4 இலக்க PIN',
        resetPinBtn: 'புதிய PIN சேமி',
        resetPinSuccessNotice: 'உங்கள் 4 இலக்க PIN புதுப்பிக்கப்பட்டது. புதிய PIN உடன் உள்நுழையவும்.',
        legacyBannerTitle: 'புதிய 4 இலக்க PIN உள்நுழைவு வசதி உள்ளது',
        legacyBannerDesc:
          'முன்பே பதிவு செய்த விவசாயிகள் இதைக் கட்டாயமாக மாற்ற வேண்டியதில்லை; ஆனால் பாதுகாப்பான உள்நுழைவுக்கு 4 இலக்க PIN அமைக்க பரிந்துரைக்கிறோம்.',
        legacySetupBtn: '4 இலக்க PIN அமைக்கவும்',
        legacyDismissBtn: 'பிறகு',
        setupSuccessBanner: '4 இலக்க PIN இயக்கப்பட்டது! அடுத்த முறை உங்கள் விவசாயி எண் மற்றும் 4 இலக்க PIN உடன் உள்நுழையலாம்.',
        cancelBtn: 'ரத்து செய்',
        legacyLoginToggleBtn: 'PIN இல்லாத பழைய கணக்கா? பாதுகாப்பு கேள்வி மூலம் உள்நுழைக',
        usePinLoginBtn: 'பதிலாக 4 இலக்க PIN மூலம் உள்நுழைக',
      },
      security: {
        questionLabel: 'உங்கள் பாதுகாப்பு கேள்வியைத் தேர்ந்தெடுக்கவும்',
        loginQuestionLabel: 'பதிவு செய்த பாதுகாப்பு கேள்வி',
        selectQuestionLabel: 'நீங்கள் பதிவு செய்த பாதுகாப்பு கேள்வியைத் தேர்ந்தெடுக்கவும்',
        answerLabel: 'உங்கள் தனிப்பட்ட பதில்',
        answerPlaceholder: 'உ-ம்: தஞ்சாவூர் அல்லது நெல்',
        loginAnswerPlaceholder: 'உங்கள் பதிலை உள்ளிடவும்',
        rememberNote:
          'முக்கியம்: இந்தக் கேள்வியையும் பதிலையும் நினைவில் கொள்ளுங்கள். மீண்டும் கணக்கைத் திறக்க இது தேவைப்படும்.',
        localSecurityNote:
          'குறிப்பு: உங்கள் பதில் நேரடி உரையாக அல்லாமல், பாதுகாப்பான ஹாஷ் வடிவில் இந்த உலாவியில் சேமிக்கப்படுகிறது.',
        sameScriptHint:
          'நீங்கள் தமிழ் அல்லது ஆங்கிலம் எந்த மொழியில் தட்டச்சு செய்கிறீர்களோ அதே எழுத்துவடிவில் சேமிக்கப்படும். உள்நுழையும்போதும் அதே மொழியில் பதிலளிக்கவும்.',
        verifyBtn: 'சரிபார்த்து திற',
        questions: {
          village: 'உங்கள் கிராமம் அல்லது ஊரின் பெயர் என்ன?',
          first_crop: 'நீங்கள் அதிகம் பயிரிடும் பயிர் எது?',
          mother_name: 'உங்கள் அம்மாவின் பெயர் என்ன?',
          school: 'நீங்கள் படித்த முதல் பள்ளியின் பெயர் என்ன?',
        },
      },
    },

    welcome: {
      promptHeading: 'உங்கள் பயிர் பிரச்சனை அல்லது உதவித் திட்டம் பற்றி தமிழில் கேளுங்கள்',
      promptHint:
        'மைக்கை அழுத்திப் பேசுங்கள், உரையை சரிபார்த்து "உறுதிப்படுத்தி அனுப்பு" என்பதைத் தட்டவும்.',
    },

    mic: {
      start: 'பேசவும்',
      stop: 'நிறுத்து',
      startAria: 'பேசத் தொடங்கு',
      stopAria: 'பதிவை நிறுத்து',
      listeningBadge: 'கேட்டுக்கொண்டிருக்கிறேன்...',
      readyBadge: 'மைக்ரோஃபோன் தயார்',
      processingBadge: 'பதில் தயாராகிறது...',
      retryBtn: 'மீண்டும் முயற்சி செய்',
      expectingLangLabel: (nativeName, locale) =>
        `பேச்சுணர் மொழி: ${nativeName} (${locale})`,
      districtClaimNote:
        'உலாவி பேச்சுணரி மொழி அடிப்படையில் (${locale}) செயல்படும்; வட்டாரச் சொற்கள் தனி அகராதியால் புரிந்துகொள்ளப்படும்.',
      speechPrivacyNote:
        'குரல் உள்ளீடு உங்கள் உலாவியின் பேச்சுணர் சேவையைப் பயன்படுத்துகிறது; இது மைக்ரோஃபோன் ஒலியை உலாவியின் பேச்சுச் சேவை மூலம் செயலாக்கக்கூடும். எப்போது வேண்டுமானாலும் கீழே தட்டச்சு செய்யலாம்.',
      errors: {
        PERMISSION_DENIED:
          'மைக்ரோஃபோன் அனுமதி தேவை. உலாவி அமைப்புகளில் அனுமதிக்கவும்.',
        NO_SPEECH: 'குரல் கேட்கவில்லை. தெளிவாகப் பேசி மீண்டும் முயற்சிக்கவும்.',
        UNCLEAR_SPEECH:
          'பின்னணி சத்தத்தால் தெளிவாகப் புரியவில்லை. அமைதியான இடத்தில் இருந்து மீண்டும் பேசுங்கள்.',
        UNSUPPORTED:
          'இந்த உலாவியில் குரல் பதிவு வசதி இல்லை. கீழே தட்டச்சு செய்து அனுப்புங்கள்.',
        LOCALE_UNSUPPORTED:
          'தேர்ந்தெடுத்த மொழிக்கு உலாவி குரல் பதிவு ஆதரவு இல்லை. கீழே தட்டச்சு செய்யவும்.',
        MIC_BUSY:
          'மைக்ரோஃபோன் தற்போது பயன்பாட்டில் உள்ளது. சிறிது நேரத்தில் முயற்சிக்கவும்.',
        RECOGNITION_ERROR:
          'குரலை உணர்வதில் சிக்கல். மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
        LOW_CONFIDENCE:
          'சத்தத்தால் சில வார்த்தைகள் தெளிவின்றி இருக்கலாம். அனுப்பும் முன் கீழே உள்ள உரையை சரிபார்க்கவும்.',
      },
    },

    verifier: {
      listeningHint:
        'கேட்கிறது... பேசியது இங்கே தோன்றும். முடிந்ததும் "உறுதிப்படுத்தி அனுப்பு" அழுத்தவும்.',
      reviewHint: 'சரிபார்க்கவும் — தேவையெனில் திருத்தி அனுப்பவும்',
      placeholderListening:
        'தமிழில் பேசுங்கள்... நீங்கள் இடைநிறுத்தினாலும் பதிவு தொடரும்.',
      inputAria: 'பேசிய உரையை சரிபார்க்கவும்',
      nowSpeakingPrefix: 'இப்போது கேட்பது:',
      continuousNote:
        'நீங்கள் நிறுத்தும் வரை பதிவு தொடரும். சரியாக இருந்தால் "உறுதிப்படுத்தி அனுப்பு" தட்டவும்.',
      editNote:
        '"கேள்" பொத்தானால் சரிபார்த்து அல்லது திருத்தி பின் அனுப்பவும்.',
      clearAndRetry: 'அழித்து மீண்டும் பேசு',
      confirmAndSend: 'உறுதிப்படுத்தி அனுப்பு',
    },

    fallbackInput: {
      toggleBtn: 'அல்லது தட்டச்சு செய்யவும்',
      placeholder: 'உங்கள் பயிர் கேள்வியை இங்கே தட்டச்சு செய்யவும்...',
      inputAria: 'உங்கள் பயிர் கேள்வியை தட்டச்சு செய்யவும்',
      sendAria: 'அனுப்பு',
    },

    speaker: {
      listen: 'கேள்',
      replay: 'மீண்டும் கேள்',
      stop: 'நிறுத்து',
      preparing: 'குரல் தயாராகிறது...',
      stopAria: 'குரலை நிறுத்து',
      speakingPrefix: (nativeName) => `${nativeName} மொழியில் ஒலிக்கிறது...`,
    },

    tts: {
      UNSUPPORTED:
        'இந்த உலாவியில் குரல் வெளியீடு இல்லை. மேலே உள்ள தகவலைப் படிக்கவும்.',
      NO_REGIONAL_VOICE: (nativeName) =>
        `உங்கள் உலாவியில் ${nativeName} குரல் இல்லை, நியூரல் குரல் சேவையும் கிடைக்கவில்லை. திரையில் உள்ள பதிலைப் படிக்கவும்.`,
      FALLBACK_NOTICE: (nativeName) =>
        `இயல்பான ${nativeName} நியூரல் குரல் சர்வர் கிடைக்காததால் உலாவி சாதாரண குரலைப் பயன்படுத்துகிறோம்.`,
      AUTOPLAY_BLOCKED:
        'தானியங்கி ஒலியை உலாவி தடுத்தது. கேட்க "கேள்" பொத்தானை அழுத்தவும்.',
      PLAYBACK_FAILED:
        'குரலை இயக்க முடியவில்லை. திரையில் உள்ள ஆலோசனையைப் படிக்கவும்.',
    },

    assistantView: {
      farmerLabel: 'நீங்கள்',
      assistantLabel: 'ரைது மித்ரா',
      chooseOptionHint:
        'கீழே ஒரு பதிலைத் தேர்ந்தெடுக்கவும் (அல்லது பேசி / தட்டச்சு செய்யவும்):',
      officialLinksTitle: 'அரசு இணையதளங்கள் மற்றும் தகவல் இணைப்புகள்:',
      saveToNotesBtn: 'குறிப்புகளில் சேமி',
      savedToNotesBtn: 'குறிப்புகளில் சேமிக்கப்பட்டது',
      sidePanelTitle: 'பேசவும் அல்லது தட்டச்சு செய்யவும்',
      sidePanelSub: 'நீங்கள் உறுதிப்படுத்தும் வரை பதிவு தொடரும்',
      newChatBtn: 'புதிய உரையாடல்',
      languageBadge: (langName, regionLabel) =>
        regionLabel ? `${langName} • ${regionLabel}` : langName,
    },

    customQuestion: {
      title: 'தனிப்பயன் கேள்வி (Custom Question)',
      triggerBtn: 'வேறொரு கேள்வி கேட்கவும்',
      closeBtn: 'மூடு',
      hint: 'இந்த விருப்பங்களுக்கு அப்பால் வேறு கேள்வி இருந்தால், பேசி அல்லது தட்டச்சு செய்து உரையாடலைத் தொடரவும்.',
      speakBtn: 'பேசி கேட்கவும்',
      stopSpeakBtn: 'பேசுவதை நிறுத்து',
      placeholder: 'உங்கள் தனிப்பயன் கேள்வியை இங்கே தட்டச்சு செய்யவும்...',
      inputAria: 'தனிப்பயன் கேள்வியை தட்டச்சு செய்யவும்',
      sendBtn: 'கேள்வியை அனுப்பு',
      customBadge: 'தனிப்பயன் கேள்வி',
    },

    history: {
      title: 'முந்தைய உரையாடல்கள்',
      subtitle:
        'பழைய உரையாடல்களை அவற்றின் அசல் மொழியிலேயே பார்த்து தொடரலாம்',
      clearAllBtn: 'வரலாற்றை அழி',
      localNotice:
        'குறிப்பு: விவசாயி எண், உரையாடல் வரலாறு மற்றும் குறிப்புகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும்.',
      emptyTitle: 'பழைய உரையாடல்கள் இல்லை',
      emptyDesc:
        'நீங்கள் கேட்கும் ஒவ்வொரு உரையாடலும் அதன் மொழியிலேயே இங்கே சேமிக்கப்படும்.',
      speakNowBtn: 'இப்போது பேசத் தொடங்கு',
      firstQuestionLabel: 'முதல் கேள்வி:',
      latestAnswerLabel: 'கடைசி பதில்:',
      questionsCount: (count) => `${count} கேள்விகள்`,
      savedInNotes: 'குறிப்பில் உள்ளது',
      saveNote: 'குறிப்பில் சேர்',
      openBtn: 'திற',
      continueBtn: 'தொடரவும்',
      originalLangTag: (nativeName) => `${nativeName}-ல் சேமிக்கப்பட்டது`,
      today: 'இன்று',
      yesterday: 'நேற்று',
      intents: {
        CROP_LOSS_COMPENSATION: 'பயிர் இழப்பீடு / நிவாரணம்',
        GOVERNMENT_SCHEMES: 'அரசு திட்டங்கள் / மானியம்',
        CROP_DISEASE: 'பயிர் நோய் / பூச்சி பாதுகாப்பு',
        CROP_DIVERSIFICATION_AND_RISK_PLANNING: 'மாற்றுப் பயிர் & எதிர்கால பாதுகாப்பு',
        GENERAL_AGRICULTURE: 'பொது வேளாண் ஆலோசனை',
      },
    },

    notes: {
      title: 'என் பயிர் குறிப்புகள்',
      subtitle:
        'ரைது மித்ரா ஆலோசனைகளையும் உங்கள் வயல் பணிகளையும் இங்கே சேமிக்கவும்',
      localNotice:
        'குறிப்பு: குறிப்புகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும்.',
      addTitle: 'புதிய குறிப்பு எழுதவும் அல்லது பேசவும்',
      dictateStart: 'பேசி குறிப்பு எழுது',
      dictateStop: 'பதிவை நிறுத்து',
      dictatingPrefix: 'கேட்கிறது...',
      dictatingPrompt: 'உங்கள் குறிப்பை சொல்லவும்',
      placeholder: 'உதாரணம்: நாளை காலை நெல் வயலில் வடிகால் சரிசெய்ய வேண்டும்...',
      inputAria: 'புதிய குறிப்பு விவரம்',
      saveBtn: 'குறிப்பை சேமி',
      emptyTitle: 'குறிப்புகள் எதுவும் இல்லை',
      emptyDesc:
        'உரையாடலில் உள்ள "குறிப்புகளில் சேமி" தட்டவும் அல்லது மேலே புதிய குறிப்பைச் சேர்க்கவும்.',
      aiSource: 'ரைது மித்ரா ஆலோசனை',
      farmerSource: 'என் வயல் குறிப்பு',
      questionPrefix: 'கேள்வி:',
      saveEditBtn: 'சேமி',
      cancelBtn: 'ரத்து',
      editBtn: 'திருத்து',
      deleteBtn: 'நீக்கு',
      cropTags: ['நெல்', 'மிளகாய்', 'பருத்தி', 'வேர்க்கடலை', 'மக்காச்சோளம்', 'மற்றவை'],
    },

    review: {
      buttonLabel: 'மதிப்பாய்வு (Review)',
      footerHint: 'அனைத்து வசதிகளின் அனுபவத்தையும் உங்கள் பரிந்துரைகளையும் பகிரவும்',
      modalTitle: 'செயலி மதிப்பாய்வு (Review)',
      modalSubtitle:
        'நீங்கள் எந்த வடிவத்திலும் மதிப்பாய்வு செய்யலாம் — எந்த மொழியிலும் உங்கள் சொந்த வார்த்தைகளில் தட்டச்சு செய்யவும் அல்லது பேசி பதிவு செய்யவும்.',
      closeAria: 'மதிப்பாய்வு படிவத்தை மூடு',
      writeTab: 'மதிப்பாய்வு எழுது',
      pastTab: (count) => `சேமித்த மதிப்பாய்வுகள் (${count})`,
      featureSectionTitle: 'ஒவ்வொரு வசதியிலும் உங்கள் அனுபவம் எப்படி இருந்தது?',
      featureSectionHint:
        'Rythu Mitra-வில் நீங்கள் பயன்படுத்திய வசதிகளைப் பற்றி நீங்களே தட்டச்சு செய்யவும் (அல்லது பேசவும்).',
      features: [
        {
          id: 'language_region',
          title: 'மொழி தேர்வு, இருப்பிட பரிந்துரை & வட்டார சொற்கள்',
          question:
            'மொழியைத் தேர்ந்தெடுத்தல், இருப்பிடப் பரிந்துரை மற்றும் வட்டார வேளாண் சொற்களுடன் உங்கள் அனுபவம் எப்படி இருந்தது?',
          placeholder: 'மொழி மற்றும் வட்டார சொற்கள் பற்றிய அனுபவத்தைத் தட்டச்சு செய்யவும்...',
        },
        {
          id: 'farmer_auth',
          title: 'உழவர் ஐடி, 4-இலக்க PIN & உள்நுழைவு பாதுகாப்பு',
          question:
            'உழவர் ஐடி உருவாக்குவது அல்லது உள்நுழைவது, 4-இலக்க PIN மற்றும் பாதுகாப்பு கேள்வியுடன் உங்கள் அனுபவம் எப்படி இருந்தது?',
          placeholder: 'உழவர் ஐடி மற்றும் PIN உள்நுழைவு அனுபவத்தைத் தட்டச்சு செய்யவும்...',
        },
        {
          id: 'voice_input_draft',
          title: 'குரல் பதிவு, வரைவு சரிபார்ப்பு & தட்டச்சு',
          question:
            'மைக் மூலம் பேசுவது, பேசியதைச் சரிபார்த்து திருத்துவது அல்லது கேள்விகளைத் தட்டச்சு செய்வதில் உங்கள் அனுபவம் எப்படி இருந்தது?',
          placeholder: 'பேசுவது, வரைவு திருத்தம் அல்லது தட்டச்சு அனுபவத்தைத் தட்டச்சு செய்யவும்...',
        },
        {
          id: 'voice_output',
          title: 'குரல் ஒலிபரப்பு (கேளுங்கள் / ஆடியோ தரம்)',
          question:
            'பதில்களைக் குரலாகக் கேட்பது (தெளிவு, வேகம் மற்றும் மொழி உச்சரிப்பு) எப்படி இருந்தது?',
          placeholder: 'குரல் ஒலிபரப்பு பற்றிய உங்கள் அனுபவத்தைத் தட்டச்சு செய்யவும்...',
        },
        {
          id: 'agri_guidance',
          title: 'பயிர் ஆலோசனை, திட்டங்கள், திட்டமிடல் & தனிப்பயன் கேள்விகள்',
          question:
            'பயிர் நோய் பராமரிப்பு, இழப்பீடு, அரசுத் திட்டங்கள், அடுத்த பயிர் திட்டமிடல் மற்றும் தனிப்பயன் கேள்விகளுடன் உங்கள் அனுபவம் எப்படி இருந்தது?',
          placeholder: 'வேளாண் ஆலோசனைகள் மற்றும் தனிப்பயன் கேள்விகள் பற்றிய அனுபவத்தைத் தட்டச்சு செய்யவும்...',
        },
        {
          id: 'history_notes',
          title: 'பழைய வரலாறு (History) & என் பயிர் குறிப்புகள் (Notes)',
          question:
            'பழைய உரையாடல்களைப் பார்ப்பது/தொடர்வது மற்றும் குறிப்புகளைச் சேமிப்பது, பேசி அல்லது தட்டச்சு செய்து திருத்துவது எப்படி இருந்தது?',
          placeholder: 'வரலாறு மற்றும் குறிப்புகள் பற்றிய உங்கள் அனுபவத்தைத் தட்டச்சு செய்யவும்...',
        },
      ],
      dictateBtn: 'பேசு',
      stopDictateBtn: 'நிறுத்து',
      listeningHint: 'கேட்கிறது...',
      ratingSectionTitle: 'ஒட்டுமொத்த மதிப்பீடு (5-க்கு)',
      ratingQuestion: 'Rythu Mitra செயலிக்கு 5-க்கு எத்தனை மதிப்பெண் தருவீர்கள்?',
      ratingValue: (score) => `${score} / 5`,
      ratingLabels: {
        1: 'மோசம்',
        2: 'பரவாயில்லை',
        3: 'நன்று',
        4: 'மிக நன்று',
        5: 'அருமை',
      },
      improvementsTitle: 'மேம்படுத்த வேண்டிய இடங்கள்',
      improvementsQuestion:
        'செயலியில் எந்த இடங்கள் அல்லது பகுதிகள் மேம்படுத்தப்பட வேண்டும்? தயவுசெய்து நீங்களே தட்டச்சு செய்யவும்.',
      improvementsPlaceholder:
        'மேம்படுத்த வேண்டிய திரைகள், வசதிகள் அல்லது படிகளை நீங்களே தட்டச்சு செய்யவும்...',
      suggestionsTitle: 'உங்கள் பரிந்துரைகள்',
      suggestionsQuestion:
        'Rythu Mitra-விற்கு ஏதேனும் பரிந்துரைகள் அல்லது புதிய யோசனைகள் உள்ளதா? தயவுசெய்து நீங்களே தட்டச்சு செய்யவும்.',
      suggestionsPlaceholder:
        'உங்கள் பரிந்துரைகள் அல்லது யோசனைகளை இங்கே நீங்களே தட்டச்சு செய்யவும்...',
      manualOnlyNote:
        'தயவுசெய்து உங்கள் கருத்துக்களை உங்கள் சொந்த வார்த்தைகளில் தட்டச்சு செய்யவும் (முன்-அமைக்கப்பட்ட விருப்பங்கள் அல்ல).',
      validation: {
        missingRating: 'சமர்ப்பிக்கும் முன் 5 நட்சத்திரங்களில் ஒரு மதிப்பீட்டைத் தேர்ந்தெடுக்கவும்.',
        missingFeedback:
          'குறைந்தது ஒரு வசதி அனுபவம், மேம்படுத்த வேண்டிய இடம் அல்லது பரிந்துரையைத் தட்டச்சு செய்யவும்.',
      },
      submitBtn: 'மதிப்பாய்வை சமர்ப்பி',
      cancelBtn: 'ரத்து',
      successTitle: 'உங்கள் மதிப்பாய்விற்கு நன்றி!',
      successDesc: 'உங்கள் விரிவான மதிப்பாய்வும் பரிந்துரைகளும் சேமிக்கப்பட்டன.',
      writeAnotherBtn: 'மற்றொரு மதிப்பாய்வு எழுது',
      viewSavedBtn: 'சேமித்த மதிப்பாய்வுகளைப் பார்',
      doneBtn: 'மூடு',
      emptyPastTitle: 'இதுவரை மதிப்பாய்வுகள் எதுவும் இல்லை',
      emptyPastDesc:
        'நீங்கள் சமர்ப்பித்த மதிப்பாய்வுகள், 5-க்கு மதிப்பீடுகள் மற்றும் பரிந்துரைகள் இங்கே தோன்றும்.',
      farmerIdLabel: 'உழவர் ஐடி',
      ratingOutOfFive: 'மதிப்பீடு',
      improvementsLabel: 'மேம்படுத்த வேண்டிய இடங்கள்',
      suggestionsLabel: 'பரிந்துரைகள்',
    },
  },

  kn: {
    appName: 'Rythu Mitra',
    appTagline: 'ನಿಮ್ಮ ಬೆಳೆಗೆ ಆತ್ಮೀಯ ಗೆಳೆಯ',
    loading: 'Rythu Mitra ತೆರೆಯುತ್ತಿದೆ...',
    freeBadge: '100% ಉಚಿತ ಸೇವೆ — ಲಾಗಿನ್ ಅಥವಾ API ಕೀ ಅಗತ್ಯವಿಲ್ಲ',

    navAria: 'ಮುಖ್ಯ ವಿಭಾಗಗಳು',
    tabs: {
      speak: 'ಮಾತನಾಡಿ',
      history: 'ಇತಿಹಾಸ',
      notes: 'ಟಿಪ್ಪಣಿಗಳು',
    },

    header: {
      switchFarmerTitle: 'ರೈತ ಐಡಿ ಬದಲಾಯಿಸಿ',
      changeRegionTitle: 'ಭಾಷೆ ಮತ್ತು ಪ್ರದೇಶ ಬದಲಾಯಿಸಿ',
      newConversation: 'ಹೊಸ ಮಾತುಕತೆ',
      newConversationAria: 'ಹೊಸ ಸಂಭಾಷಣೆ ಪ್ರಾರಂಭಿಸಿ',
      languageSelectorLabel: 'ಭಾಷೆ',
      useLocationBtn: 'ನನ್ನ ಪ್ರದೇಶದ ಆಧಾರದಲ್ಲಿ ಭಾಷೆ ಸೂಚಿಸಿ',
      locatingBtn: 'ಪ್ರದೇಶ ನೋಡಲಾಗುತ್ತಿದೆ...',
      languageLockTitle: 'ಲಾಗಿನ್ ಆಗಿರುವಾಗ ಭಾಷೆ ಬದಲಾಯಿಸಲಾಗುವುದಿಲ್ಲ',
      languageLockMessage: (langName, stateName) =>
        `ನೀವು ಭಾಷೆಯನ್ನು ಏಕೆ ಬದಲಾಯಿಸಲು ಬಯಸುತ್ತೀರಿ? ನೀವು ${langName}${
          stateName ? ` (${stateName})` : ''
        } ಪ್ರದೇಶಕ್ಕೆ ಸೇರಿದವರಾಗಿದ್ದೀರಿ; ಆದ್ದರಿಂದ ನಿಮ್ಮ ಸಮಸ್ಯೆ ಬಗೆಹರಿಯುವವರೆಗೆ ಇದೇ ಭಾಷೆಯಲ್ಲಿ ಮುಂದುವರಿಯಿರಿ. ಇಲ್ಲದಿದ್ದರೆ ದಯವಿಟ್ಟು ಲಾಗ್ ಔಟ್ ಮಾಡಿ.`,
      languageLockContinueBtn: (langName) => `${langName} ನಲ್ಲಿ ಮುಂದುವರಿಯಿರಿ`,
      languageLockLogoutBtn: 'ಲಾಗ್ ಔಟ್ ಮಾಡಿ',
    },

    locationPrompt: {
      askUseStateLanguage: (stateName, langNative) =>
        `ನೀವು ${stateName} ಪ್ರದೇಶದಲ್ಲಿದ್ದೀರಿ ಎಂದು ಕಾಣುತ್ತದೆ. ${langNative} ಭಾಷೆಯನ್ನು ಬಳಸಲು ಇಷ್ಟಪಡುತ್ತೀರಾ?`,
      yesUseLanguage: (langNative) => `ಹೌದು, ${langNative} ಬಳಸಿ`,
      noContinueEnglish: 'ಬೇಡ, English ನಲ್ಲಿ ಮುಂದುವರಿಸಿ',
      chooseAnother: 'ಬೇರೆ ಭಾಷೆ ಆರಿಸಿ',
      ambiguousTitle: (stateName) =>
        stateName
          ? `ನೀವು ಬಹುಭಾಷಾ / ಗಡಿ ಪ್ರದೇಶದಲ್ಲಿ (${stateName}) ಇದ್ದೀರಿ. ದಯವಿಟ್ಟು ನಿಮಗೆ ಸುಲಭವಾದ ಭಾಷೆಯನ್ನು ನೀವೇ ಆರಿಸಿ.`
          : 'ನಿಖರ ಭಾಷೆಯನ್ನು ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ಭಾಷೆ ಆರಿಸಿ.',
      permissionDeniedNotice:
        'ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿಲ್ಲ. ಪರವಾಗಿಲ್ಲ — ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ಮೇಲಿನಿಂದ ಭಾಷೆ ಬದಲಿಸಬಹುದು.',
      unavailableNotice:
        'ಈ ಸಾಧನದಲ್ಲಿ ಸ್ಥಳ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ಭಾಷೆ ಆರಿಸಿ.',
      privacyNote:
        'ಐಚ್ಛಿಕ: ನೀವು ಕೇಳಿದಾಗ ಮಾತ್ರ ಅಂದಾಜು ರಾಜ್ಯವನ್ನು ಪರಿಶೀಲಿಸುತ್ತೇವೆ; ನಿಖರ GPS ಸಂಖ್ಯೆಗಳನ್ನು ಉಳಿಸುವುದಿಲ್ಲ ಅಥವಾ ಹೊರಗೆ ಕಳಿಸುವುದಿಲ್ಲ.',
    },

    setup: {
      chooseLangHeading: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆರಿಸಿ',
      chooseLangSub:
        'ಡೀಫಾಲ್ಟ್ ಆಗಿ English ಇರುತ್ತದೆ. ನೀವು ಬೇಕಾದರೆ ಕನ್ನಡ ಅಥವಾ ಇತರೆ ದಕ್ಷಿಣ ಭಾರತದ ಭಾಷೆ ಆರಿಸಬಹುದು.',
      newFarmerTitle: 'ಹೊಸ ರೈತ ಐಡಿ ಪಡೆಯಿರಿ',
      newFarmerDesc:
        'ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಟಿಪ್ಪಣಿಗಳನ್ನು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲು 5 ಅಥವಾ 6 ಅಂಕಿಯ ಐಡಿ ನೀಡಲಾಗುತ್ತದೆ.',
      createRandomBtn: 'ಹೊಸ ಐಡಿ ರಚಿಸಿ (Random ID)',
      orCustomLabel: 'ಅಥವಾ ನಿಮಗಿಷ್ಟವಾದ 5–6 ಅಂಕಿಯ ಐಡಿ ನಮೂದಿಸಿ:',
      customPlaceholder: 'ಉದಾ: 48291',
      createBtn: 'ರಚಿಸಿ',
      existingTitle: 'ಈಗಾಗಲೇ ರೈತ ಐಡಿ ಇದೆಯೇ?',
      existingPlaceholder: 'ನಿಮ್ಮ 5 ಅಥವಾ 6 ಅಂಕಿಯ ಐಡಿ',
      openBtn: 'ತೆರೆಯಿರಿ',
      reassignedNotice: (oldId, newId) =>
        `ನೀವು ನೀಡಿದ ಐಡಿ (${oldId}) ಈಗಾಗಲೇ ಬೇರೆಯವರಿಗೆ ಇದೆ. ಹೀಗಾಗಿ ನಿಮಗೆ ವಿಶೇಷ ಹೊಸ ಐಡಿ ${newId} ನೀಡಲಾಗಿದೆ.`,
      yourFarmerIdLabel: 'ನಿಮ್ಮ ರೈತ ಐಡಿ (ಗುರುತಿಡಿ):',
      regionHeading: 'ನಿಮ್ಮ ಪ್ರದೇಶ / ಸ್ಥಳೀಯ ಕೃಷಿ ಪದಗಳನ್ನು ಆರಿಸಿ',
      regionSub:
        'ಸ್ಥಳೀಯ ಬೆಳೆ ಮತ್ತು ರೋಗ ಪದಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಇದು ಸಹಾಯ ಮಾಡುತ್ತದೆ. (ಧ್ವನಿ ಪ್ರಮಾಣಿತ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿಸುತ್ತದೆ.)',
      continueBtn: 'ಸಹಾಯಕರನ್ನು ತೆರೆಯಿರಿ',
      errors: {
        randomFailed: 'ಹೊಸ ಐಡಿ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        registerFailed: 'ಈ ಐಡಿ ನೋಂದಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        notFound: 'ಪರಿಶೀಲನೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ರೈತ ಐಡಿ, ಭದ್ರತಾ ಪ್ರಶ್ನೆ ಮತ್ತು ಉತ್ತರವನ್ನು ಪರಿಶೀಲಿಸಿ.',
        verifyFailed: 'ಪರಿಶೀಲನೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ರೈತ ಐಡಿ, ಭದ್ರತಾ ಪ್ರಶ್ನೆ ಮತ್ತು ಉತ್ತರವನ್ನು ಪರಿಶೀಲಿಸಿ.',
        lockedOut: (seconds) =>
          `ಹಲವು ಬಾರಿ ತಪ್ಪು ಉತ್ತರ ನೀಡಲಾಗಿದೆ. ದಯವಿಟ್ಟು ${seconds} ಸೆಕೆಂಡುಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.`,
        missingAnswer: 'ದಯವಿಟ್ಟು ಭದ್ರತಾ ಪ್ರಶ್ನೆಯನ್ನು ಆರಿಸಿ ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳ ಉತ್ತರ ನೀಡಿ.',
        saveRegionFailed: 'ಪ್ರದೇಶ ವಿವರ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        invalidPin: 'ದಯವಿಟ್ಟು ಸರಿಯಾದ 4 ಅಂಕಿಯ PIN ನಮೂದಿಸಿ.',
        pinMismatch: 'PIN ಮತ್ತು ದೃಢೀಕರಣ PIN ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
        pinReentryMismatch: 'ಎರಡನೇ ಭದ್ರತಾ ಪರಿಶೀಲನೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಅದೇ 4 ಅಂಕಿಯ PIN ಅನ್ನು ಮತ್ತೆ ನಮೂದಿಸಿ.',
      },
      pin: {
        farmerIdLabel: 'ನಿಮ್ಮ ರೈತ ಐಡಿ (5–6 ಅಂಕಿಗಳು)',
        generateRandomBtn: 'ರ್ಯಾಂಡಮ್ ಐಡಿ',
        createPinLabel: '4 ಅಂಕಿಯ PIN ರಚಿಸಿ',
        createPinPlaceholder: '4 ಅಂಕಿಗಳು (ಉದಾ: 1234)',
        confirmPinLabel: '4 ಅಂಕಿಯ PIN ದೃಢೀಕರಿಸಿ',
        confirmPinPlaceholder: 'ಮತ್ತೆ 4 ಅಂಕಿಗಳು',
        pinMismatchHint: 'PIN ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
        pinMatchedHint: 'PIN ಹೊಂದಾಣಿಕೆಯಾಗಿದೆ.',
        continueToSecondCheckBtn: 'ಮುಂದುವರಿಸಿ',
        secondCheckTitle: 'ಎರಡನೇ ಭದ್ರತಾ ಪರಿಶೀಲನೆ',
        secondCheckDesc: 'ಹೆಚ್ಚುವರಿ ಭದ್ರತೆಗಾಗಿ, ಖಾತೆಯನ್ನು ಉಳಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ 4 ಅಂಕಿಯ PIN ಅನ್ನು ಮತ್ತೊಮ್ಮೆ ನಮೂದಿಸಿ.',
        reenterPinLabel: '4 ಅಂಕಿಯ PIN ಮತ್ತೆ ನಮೂದಿಸಿ',
        completeSignupBtn: 'ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಿ',
        backBtn: 'ಹಿಂದೆ',
        signupSuccessNotice: (rythuId) =>
          `ಖಾತೆ ರಚಿಸಲಾಗಿದೆ ಮತ್ತು ಸುರಕ್ಷಿತಗೊಳಿಸಲಾಗಿದೆ! ನಿಮ್ಮ ರೈತ ಐಡಿ ${rythuId}. ದಯವಿಟ್ಟು ಕೆಳಗೆ ನಿಮ್ಮ ರೈತ ಐಡಿ ಮತ್ತು 4 ಅಂಕಿಯ PIN ಬಳಸಿ ಲಾಗಿನ್ ಆಗಿ.`,
        loginPinLabel: 'ನಿಮ್ಮ 4 ಅಂಕಿಯ PIN ನಮೂದಿಸಿ',
        loginPinPlaceholder: '4 ಅಂಕಿಯ PIN',
        loginBtn: 'ಪರಿಶೀಲಿಸಿ ಲಾಗಿನ್ ಆಗಿ',
        forgotPinBtn: 'PIN ಮರೆತಿರುವಿರಾ? ಭದ್ರತಾ ಪ್ರಶ್ನೆಯೊಂದಿಗೆ ಮರುಹೊಂದಿಸಿ',
        resetPinTitle: '4 ಅಂಕಿಯ PIN ಮರುಹೊಂದಿಸಿ',
        newPinLabel: 'ಹೊಸ 4 ಅಂಕಿಯ PIN',
        resetPinBtn: 'ಹೊಸ PIN ಉಳಿಸಿ',
        resetPinSuccessNotice: 'ನಿಮ್ಮ 4 ಅಂಕಿಯ PIN ನವೀಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಹೊಸ PIN ನೊಂದಿಗೆ ಲಾಗಿನ್ ಆಗಿ.',
        legacyBannerTitle: 'ಹೊಸ 4 ಅಂಕಿಯ PIN ಲಾಗಿನ್ ಲಭ್ಯವಿದೆ',
        legacyBannerDesc:
          'ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ ರೈತರು ಇದನ್ನು ತಕ್ಷಣ ಬದಲಾಯಿಸಬೇಕಾಗಿಲ್ಲ, ಆದರೆ ಸುರಕ್ಷಿತ ಲಾಗಿನ್‌ಗಾಗಿ 4 ಅಂಕಿಯ PIN ಹೊಂದಿಸಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇವೆ.',
        legacySetupBtn: '4 ಅಂಕಿಯ PIN ಹೊಂದಿಸಿ',
        legacyDismissBtn: 'ನಂತರ',
        setupSuccessBanner: '4 ಅಂಕಿಯ PIN ಸಕ್ರಿಯಗೊಂಡಿದೆ! ಮುಂದಿನ ಬಾರಿ ನಿಮ್ಮ ರೈತ ಐಡಿ ಮತ್ತು 4 ಅಂಕಿಯ PIN ಬಳಸಿ ಲಾಗಿನ್ ಆಗಬಹುದು.',
        cancelBtn: 'ರದ್ದುಮಾಡಿ',
        legacyLoginToggleBtn: 'PIN ಇಲ್ಲದ ಹಳೆಯ ಖಾತೆಯೇ? ಭದ್ರತಾ ಪ್ರಶ್ನೆಯೊಂದಿಗೆ ಲಾಗಿನ್ ಆಗಿ',
        usePinLoginBtn: 'ಬದಲಿಗೆ 4 ಅಂಕಿಯ PIN ಬಳಸಿ ಲಾಗಿನ್ ಆಗಿ',
      },
      security: {
        questionLabel: 'ನಿಮ್ಮ ಭದ್ರತಾ ಪ್ರಶ್ನೆಯನ್ನು ಆರಿಸಿ',
        loginQuestionLabel: 'ನೋಂದಾಯಿಸಿದ ಭದ್ರತಾ ಪ್ರಶ್ನೆ',
        selectQuestionLabel: 'ನೀವು ನೋಂದಾಯಿಸಿದ ಭದ್ರತಾ ಪ್ರಶ್ನೆಯನ್ನು ಆರಿಸಿ',
        answerLabel: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಉತ್ತರ',
        answerPlaceholder: 'ಉದಾ: ಮಂಡ್ಯ ಅಥವಾ ಭತ್ತ',
        loginAnswerPlaceholder: 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ನಮೂದಿಸಿ',
        rememberNote:
          'ಮುಖ್ಯ ಸೂಚನೆ: ಈ ಪ್ರಶ್ನೆ ಮತ್ತು ಉತ್ತರವನ್ನು ದಯವಿಟ್ಟು ನೆನಪಿಡಿ. ಮುಂದೆ ಖಾತೆ ತೆರೆಯಲು ಇವು ಬೇಕಾಗುತ್ತವೆ.',
        localSecurityNote:
          'ಗಮನಿಸಿ: ನಿಮ್ಮ ಉತ್ತರವು ನೇರ ಪಠ್ಯವಾಗಿರದೆ ಸುರಕ್ಷಿತ ಹ್ಯಾಶ್ ರೂಪದಲ್ಲಿ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.',
        sameScriptHint:
          'ನೀವು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಯಾವ ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರ ಟೈಪ್ ಮಾಡುತ್ತೀರೋ ಅದೇ ಭಾಷೆಯಲ್ಲಿ ಉಳಿಯುತ್ತದೆ. ಲಾಗಿನ್ ಆಗುವಾಗಲೂ ಅದೇ ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರ ನೀಡಿ.',
        verifyBtn: 'ಪರಿಶೀಲಿಸಿ ತೆರೆಯಿರಿ',
        questions: {
          village: 'ನಿಮ್ಮ ಗ್ರಾಮ ಅಥವಾ ಊರಿನ ಹೆಸರೇನು?',
          first_crop: 'ನೀವು ಹೆಚ್ಚು ಬೆಳೆಯುವ ಬೆಳೆ ಯಾವುದು?',
          mother_name: 'ನಿಮ್ಮ ತಾಯಿಯ ಹೆಸರೇನು?',
          school: 'ನಿಮ್ಮ ಮೊದಲ ಶಾಲೆಯ ಹೆಸರೇನು?',
        },
      },
    },

    welcome: {
      promptHeading: 'ನಿಮ್ಮ ಬೆಳೆ ಸಮಸ್ಯೆಯನ್ನು ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ',
      promptHint:
        'ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ, ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ "ದೃಢಪಡಿಸಿ ಕಳಿಸಿ" ಒತ್ತಿರಿ.',
    },

    mic: {
      start: 'ಮಾತನಾಡಿ',
      stop: 'ನಿಲ್ಲಿಸಿ',
      startAria: 'ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ',
      stopAria: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
      listeningBadge: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ...',
      readyBadge: 'ಮೈಕ್ರೊಫೋನ್ ಸಿದ್ಧವಾಗಿದೆ',
      processingBadge: 'ಉತ್ತರ ಸಿದ್ಧಪಡಿಸುತ್ತಿದ್ದೇನೆ...',
      retryBtn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      expectingLangLabel: (nativeName, locale) =>
        `ಧ್ವನಿ ಗುರುತಿಸುವ ಭಾಷೆ: ${nativeName} (${locale})`,
      districtClaimNote:
        'ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಭಾಷಾ ಮಟ್ಟದಲ್ಲಿ (${locale}) ಕೆಲಸ ಮಾಡುತ್ತದೆ; ಪ್ರಾದೇಶಿಕ ಪದಗಳನ್ನು ಪ್ರತ್ಯೇಕ ನಿಘಂಟಿನಿಂದ ಅರ್ಥೈಸಲಾಗುತ್ತದೆ.',
      speechPrivacyNote:
        'ಧ್ವನಿ ಇನ್‌ಪುಟ್ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಸೇವೆಯನ್ನು ಬಳಸುತ್ತದೆ, ಅದು ಮೈಕ್ರೊಫೋನ್ ಆಡಿಯೊವನ್ನು ಬ್ರೌಸರ್‌ನ ಧ್ವನಿ ಸೇವೆಯ ಮೂಲಕ ಸಂಸ್ಕರಿಸಬಹುದು. ಬೇಕಾದರೆ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಬಹುದು.',
      errors: {
        PERMISSION_DENIED:
          'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನೀಡಿ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅನುಮತಿಸಿ.',
        NO_SPEECH: 'ಮಾತು ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        UNCLEAR_SPEECH:
          'ಸುತ್ತಮುತ್ತಲಿನ ಶಬ್ದದಿಂದ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಲಿಲ್ಲ. ಶಾಂತವಾದ ಸ್ಥಳದಿಂದ ಮತ್ತೆ ಮಾತನಾಡಿ.',
        UNSUPPORTED:
          'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ ಕಳಿಸಿ.',
        LOCALE_UNSUPPORTED:
          'ಆಯ್ದ ಭಾಷೆಗೆ ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿಸುತ್ತಿಲ್ಲ. ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
        MIC_BUSY:
          'ಮೈಕ್ರೊಫೋನ್ ಈಗ ಬಳಕೆಯಲ್ಲಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.',
        RECOGNITION_ERROR:
          'ಧ್ವನಿ ಗುರುತಿಸುವಲ್ಲಿ ತೊಂದರೆಯಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
        LOW_CONFIDENCE:
          'ಶಬ್ದದ ಕಾರಣ ಕೆಲವು ಪದಗಳು ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದಿರಬಹುದು. ಕಳಿಸುವ ಮೊದಲು ಕೆಳಗಿನ ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.',
      },
    },

    verifier: {
      listeningHint:
        'ಕೇಳುತ್ತಿದ್ದೇನೆ... ನೀವು ಹೇಳಿದ್ದು ಇಲ್ಲಿ ಬರುತ್ತದೆ. ಮುಗಿದ ನಂತರ "ದೃಢಪಡಿಸಿ ಕಳಿಸಿ" ಒತ್ತಿ.',
      reviewHint: 'ಪರಿಶೀಲಿಸಿ — ಬೇಕಾದರೆ ತಿದ್ದುಪಡಿ ಮಾಡಿ ಕಳಿಸಿ',
      placeholderListening:
        'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ... ಸಣ್ಣ ವಿರಾಮದಲ್ಲಿಯೂ ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲುವುದಿಲ್ಲ.',
      inputAria: 'ಹೇಳಿದ ವಾಕ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ',
      nowSpeakingPrefix: 'ಈಗ ಕೇಳುತ್ತಿರುವುದು:',
      continuousNote:
        'ನೀವು ನಿಲ್ಲಿಸುವವರೆಗೆ ರೆಕಾರ್ಡಿಂಗ್ ಮುಂದುವರಿಯುತ್ತದೆ. ಸರಿಯಾಗಿದ್ದರೆ "ದೃಢಪಡಿಸಿ ಕಳಿಸಿ" ಒತ್ತಿ.',
      editNote:
        '"ಕೇಳಿ" ಬಟನ್ ಒತ್ತಿ ಕೇಳಬಹುದು ಅಥವಾ ಮೇಲೆ ತಿದ್ದುಪಡಿ ಮಾಡಿ ಕಳಿಸಿ.',
      clearAndRetry: 'ಅಳಿಸಿ ಮತ್ತೆ ಹೇಳಿ',
      confirmAndSend: 'ದೃಢಪಡಿಸಿ ಕಳಿಸಿ',
    },

    fallbackInput: {
      toggleBtn: 'ಅಥವಾ ಟೈಪ್ ಮಾಡಿ',
      placeholder: 'ನಿಮ್ಮ ಬೆಳೆ ಸಮಸ್ಯೆಯನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...',
      inputAria: 'ನಿಮ್ಮ ಬೆಳೆ ಸಮಸ್ಯೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ',
      sendAria: 'ಕಳಿಸಿ',
    },

    speaker: {
      listen: 'ಕೇಳಿ',
      replay: 'ಮತ್ತೆ ಕೇಳಿ',
      stop: 'ನಿಲ್ಲಿಸಿ',
      preparing: 'ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
      stopAria: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
      speakingPrefix: (nativeName) => `${nativeName}ದಲ್ಲಿ ಕೇಳಿಸುತ್ತಿದೆ...`,
    },

    tts: {
      UNSUPPORTED:
        'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೌಲಭ್ಯ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಮೇಲಿನ ಸಲಹೆಯನ್ನು ಓದಿ.',
      NO_REGIONAL_VOICE: (nativeName) =>
        `ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ${nativeName} ಧ್ವನಿ ಇಲ್ಲ ಮತ್ತು ನ್ಯೂರಲ್ ಧ್ವನಿ ಸರ್ವರ್ ಸಂಪರ್ಕವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರದೆಯ ಮೇಲಿನ ಉತ್ತರವನ್ನು ಓದಿ.`,
      FALLBACK_NOTICE: (nativeName) =>
        `ಸಹಜ ${nativeName} ನ್ಯೂರಲ್ ಧ್ವನಿ ಸರ್ವರ್ ಲಭ್ಯವಿಲ್ಲದ ಕಾರಣ ಬ್ರೌಸರ್ ಧ್ವನಿ ಬಳಸಲಾಗುತ್ತಿದೆ.`,
      AUTOPLAY_BLOCKED:
        'ಬ್ರೌಸರ್ ಸ್ವಯಂಚಾಲಿತ ಧ್ವನಿಯನ್ನು ತಡೆದಿದೆ. ಕೇಳಲು "ಕೇಳಿ" ಬಟನ್ ಒತ್ತಿರಿ.',
      PLAYBACK_FAILED:
        'ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಪರದೆಯ ಮೇಲಿನ ಸಲಹೆಯನ್ನು ಓದಿ.',
    },

    assistantView: {
      farmerLabel: 'ನೀವು',
      assistantLabel: 'ರೈತ ಮಿತ್ರ',
      chooseOptionHint:
        'ಕೆಳಗೆ ಒಂದು ಉತ್ತರ ಆಯ್ಕೆಮಾಡಿ (ಅಥವಾ ಮಾತನಾಡಿ / ಟೈಪ್ ಮಾಡಿ):',
      officialLinksTitle: 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು ಮತ್ತು ಲಿಂಕ್‌ಗಳು:',
      saveToNotesBtn: 'ಟಿಪ್ಪಣಿಯಲ್ಲಿ ಉಳಿಸಿ',
      savedToNotesBtn: 'ಟಿಪ್ಪಣಿಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
      sidePanelTitle: 'ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಉತ್ತರಿಸಿ',
      sidePanelSub: 'ನೀವು ದೃಢಪಡಿಸುವವರೆಗೆ ರೆಕಾರ್ಡಿಂಗ್ ನಡೆಯುತ್ತದೆ',
      newChatBtn: 'ಹೊಸ ಮಾತುಕತೆ',
      languageBadge: (langName, regionLabel) =>
        regionLabel ? `${langName} • ${regionLabel}` : langName,
    },

    customQuestion: {
      title: 'ಸ್ವಂತ ಪ್ರಶ್ನೆ (Custom Question)',
      triggerBtn: 'ಬೇರೆ ಪ್ರಶ್ನೆ ಕೇಳಿ',
      closeBtn: 'ಮುಚ್ಚಿ',
      hint: 'ಈ ಆಯ್ಕೆಗಳ ಹೊರತಾಗಿ ಬೇರೆ ಪ್ರಶ್ನೆ ಇದ್ದರೆ, ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಸಂಭಾಷಣೆ ಮುಂದುವರಿಸಿ.',
      speakBtn: 'ಮಾತನಾಡಿ ಕೇಳಿ',
      stopSpeakBtn: 'ಮಾತು ನಿಲ್ಲಿಸಿ',
      placeholder: 'ನಿಮ್ಮ ಸ್ವಂತ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...',
      inputAria: 'ನಿಮ್ಮ ಸ್ವಂತ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ',
      sendBtn: 'ಪ್ರಶ್ನೆ ಕಳಿಸಿ',
      customBadge: 'ಸ್ವಂತ ಪ್ರಶ್ನೆ',
    },

    history: {
      title: 'ಹಿಂದಿನ ಸಂಭಾಷಣೆಗಳು',
      subtitle:
        'ಹಳೆಯ ಮಾತುಕತೆಗಳನ್ನು ಅವುಗಳ ಮೂಲ ಭಾಷೆಯಲ್ಲಿಯೇ ನೋಡಿ ಮುಂದುವರಿಸಬಹುದು',
      clearAllBtn: 'ಇತಿಹಾಸ ಅಳಿಸಿ',
      localNotice:
        'ಗಮನಿಸಿ: ರೈತ ಐಡಿ, ಸಂಭಾಷಣೆ ಇತಿಹಾಸ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತವೆ.',
      emptyTitle: 'ಹಿಂದಿನ ಸಂಭಾಷಣೆಗಳು ಇಲ್ಲ',
      emptyDesc:
        'ನೀವು ಕೇಳಿದ ಪ್ರತಿ ಸಂಭಾಷಣೆ ಅದೇ ಭಾಷೆಯಲ್ಲಿ ಇಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.',
      speakNowBtn: 'ಈಗಲೇ ಮಾತನಾಡಿ',
      firstQuestionLabel: 'ಮೊದಲ ಪ್ರಶ್ನೆ:',
      latestAnswerLabel: 'ಕೊನೆಯ ಉತ್ತರ:',
      questionsCount: (count) => `${count} ಪ್ರಶ್ನೆಗಳು`,
      savedInNotes: 'ಟಿಪ್ಪಣಿಯಲ್ಲಿದೆ',
      saveNote: 'ಟಿಪ್ಪಣಿ ಉಳಿಸಿ',
      openBtn: 'ತೆರೆಯಿರಿ',
      continueBtn: 'ಮುಂದುವರಿಸಿ',
      originalLangTag: (nativeName) => `${nativeName}ದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ`,
      today: 'ಇಂದು',
      yesterday: 'ನಿನ್ನೆ',
      intents: {
        CROP_LOSS_COMPENSATION: 'ಬೆಳೆ ನಷ್ಟ ಪರಿಹಾರ / ನೆರವು',
        GOVERNMENT_SCHEMES: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು / ಸಬ್ಸಿಡಿ',
        CROP_DISEASE: 'ಬೆಳೆ ರೋಗ / ಕೀಟ ನಿರ್ವಹಣೆ',
        CROP_DIVERSIFICATION_AND_RISK_PLANNING: 'ಪರ್ಯಾಯ ಬೆಳೆ & ಮುಂದಿನ ಸುರಕ್ಷತೆ',
        GENERAL_AGRICULTURE: 'ಸಾಮಾನ್ಯ ಕೃಷಿ ಸಲಹೆ',
      },
    },

    notes: {
      title: 'ನನ್ನ ಬೆಳೆ ಟಿಪ್ಪಣಿಗಳು',
      subtitle:
        'ರೈತ ಮಿತ್ರ ಸಲಹೆಗಳು ಮತ್ತು ನಿಮ್ಮ ಹೊಲದ ಕೆಲಸಗಳನ್ನು ಇಲ್ಲಿ ಉಳಿಸಿ',
      localNotice:
        'ಗಮನಿಸಿ: ನಿಮ್ಮ ಟಿಪ್ಪಣಿಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತವೆ.',
      addTitle: 'ಹೊಸ ಟಿಪ್ಪಣಿ ಬರೆಯಿರಿ ಅಥವಾ ಮಾತನಾಡಿ',
      dictateStart: 'ಮಾತನಾಡಿ ಟಿಪ್ಪಣಿ ಬರೆಯಿರಿ',
      dictateStop: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
      dictatingPrefix: 'ಕೇಳಿಸುತ್ತಿದ್ದೇನೆ...',
      dictatingPrompt: 'ನಿಮ್ಮ ಟಿಪ್ಪಣಿ ಹೇಳಿ',
      placeholder: 'ಉದಾಹರಣೆ: ನಾಳೆ ಬೆಳಗ್ಗೆ ಗದ್ದೆಯಲ್ಲಿ ನೀರು ಹರಿಯುವ ಕಾಲುವೆ ಸರಿಪಡಿಸಬೇಕು...',
      inputAria: 'ಹೊಸ ಟಿಪ್ಪಣಿ ವಿವರ',
      saveBtn: 'ಟಿಪ್ಪಣಿ ಉಳಿಸಿ',
      emptyTitle: 'ಇನ್ನೂ ಯಾವುದೇ ಟಿಪ್ಪಣಿ ಉಳಿಸಿಲ್ಲ',
      emptyDesc:
        'ಸಂಭಾಷಣೆಯಲ್ಲಿರುವ "ಟಿಪ್ಪಣಿಯಲ್ಲಿ ಉಳಿಸಿ" ಒತ್ತಿ ಅಥವಾ ಮೇಲೆ ಹೊಸ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ.',
      aiSource: 'ರೈತ ಮಿತ್ರ ಸಲಹೆ',
      farmerSource: 'ನನ್ನ ಸ್ವಂತ ಟಿಪ್ಪಣಿ',
      questionPrefix: 'ಪ್ರಶ್ನೆ:',
      saveEditBtn: 'ಉಳಿಸಿ',
      cancelBtn: 'ರದ್ದು',
      editBtn: 'ತಿದ್ದು',
      deleteBtn: 'ಅಳಿಸಿ',
      cropTags: ['ಭತ್ತ', 'ಮೆಣಸಿನಕಾಯಿ', 'ಹತ್ತಿ', 'ಶೇಂಗಾ', 'ಮೆಕ್ಕೆಜೋಳ', 'ಇತರ'],
    },

    review: {
      buttonLabel: 'ವಿಮರ್ಶೆ (Review)',
      footerHint: 'ಎಲ್ಲಾ ವೈಶಿಷ್ಟ್ಯಗಳ ಅನುಭವ ಮತ್ತು ಸಲಹೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ',
      modalTitle: 'ಅಪ್ಲಿಕೇಶನ್ ವಿಮರ್ಶೆ (Review)',
      modalSubtitle:
        'ನೀವು ಎಲ್ಲಾ ರೂಪಗಳಲ್ಲಿಯೂ ವಿಮರ್ಶೆ ನೀಡಬಹುದು — ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ನಿಮ್ಮ ಸ್ವಂತ ಮಾತುಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ ದಾಖಲಿಸಿ.',
      closeAria: 'ವಿಮರ್ಶೆ ಫಾರ್ಮ್ ಮುಚ್ಚಿ',
      writeTab: 'ವಿಮರ್ಶೆ ಬರೆಯಿರಿ',
      pastTab: (count) => `ಉಳಿಸಿದ ವಿಮರ್ಶೆಗಳು (${count})`,
      featureSectionTitle: 'ಪ್ರತಿ ವೈಶಿಷ್ಟ್ಯದೊಂದಿಗೆ ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?',
      featureSectionHint:
        'Rythu Mitra ನಲ್ಲಿ ನೀವು ಬಳಸಿದ ವೈಶಿಷ್ಟ್ಯಗಳ ಬಗ್ಗೆ ನೀವೇ ಸ್ವತಃ ಟೈಪ್ ಮಾಡಿ (ಅಥವಾ ಮಾತನಾಡಿ).',
      features: [
        {
          id: 'language_region',
          title: 'ಭಾಷೆ ಆಯ್ಕೆ, ಸ್ಥಳ ಸಲಹೆ & ಪ್ರಾದೇಶಿಕ ಪದಗಳು',
          question:
            'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡುವುದು, ಸ್ಥಳದ ಸಲಹೆ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ಕೃಷಿ ಪದಗಳೊಂದಿಗೆ ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?',
          placeholder: 'ಭಾಷೆ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ಪದಗಳ ಕುರಿತು ನಿಮ್ಮ ಅನುಭವವನ್ನು ಟೈಪ್ ಮಾಡಿ...',
        },
        {
          id: 'farmer_auth',
          title: 'ರೈತ ಐಡಿ, 4-ಅಂಕಿಯ ಪಿನ್ & ಲಾಗಿನ್ ಭದ್ರತೆ',
          question:
            'ರೈತ ಐಡಿ ರಚಿಸುವುದು ಅಥವಾ ಲಾಗಿನ್ ಆಗುವುದು, 4-ಅಂಕಿಯ ಪಿನ್ ಮತ್ತು ಭದ್ರತಾ ಪ್ರಶ್ನೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?',
          placeholder: 'ರೈತ ಐಡಿ ಮತ್ತು ಪಿನ್ ಲಾಗಿನ್ ಅನುಭವವನ್ನು ಟೈಪ್ ಮಾಡಿ...',
        },
        {
          id: 'voice_input_draft',
          title: 'ಧ್ವನಿ ಮಾತನಾಡುವುದು, ಕರಡು ತಿದ್ದುಪಡಿ & ಟೈಪಿಂಗ್',
          question:
            'ಮೈಕ್‌ನಲ್ಲಿ ಮಾತನಾಡುವುದು, ಮಾತನಾಡಿದ ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ ತಿದ್ದುವುದು ಅಥವಾ ಪ್ರಶ್ನೆಗಳನ್ನು ಟೈಪ್ ಮಾಡುವುದರಲ್ಲಿ ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?',
          placeholder: 'ಮಾತನಾಡುವುದು, ಕರಡು ತಿದ್ದುಪಡಿ ಅಥವಾ ಟೈಪಿಂಗ್ ಅನುಭವವನ್ನು ಟೈಪ್ ಮಾಡಿ...',
        },
        {
          id: 'voice_output',
          title: 'ಧ್ವನಿ ಪ್ಲೇಬ್ಯಾಕ್ (ಕೇಳಿ / ಆಡಿಯೋ ಗುಣಮಟ್ಟ)',
          question:
            'ಉತ್ತರಗಳನ್ನು ಧ್ವನಿಯಲ್ಲಿ ಕೇಳುವುದು (ಸ್ಪಷ್ಟತೆ, ವೇಗ ಮತ್ತು ಭಾಷಾ ಉಚ್ಚಾರಣೆ) ಹೇಗೆ ಅನಿಸಿತು?',
          placeholder: 'ಧ್ವನಿ ಪ್ಲೇಬ್ಯಾಕ್ ಕುರಿತು ನಿಮ್ಮ ಅನುಭವವನ್ನು ಟೈಪ್ ಮಾಡಿ...',
        },
        {
          id: 'agri_guidance',
          title: 'ಬೆಳೆ ಸಲಹೆ, ಯೋಜನೆಗಳು, ಯೋಜನಾ ಮಾರ್ಗದರ್ಶನ & ಸ್ವಂತ ಪ್ರಶ್ನೆಗಳು',
          question:
            'ಬೆಳೆ ರೋಗ ಆರೈಕೆ, ಪರಿಹಾರ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಮುಂದಿನ ಬೆಳೆ ಯೋಜನೆ ಮತ್ತು ಸ್ವಂತ ಪ್ರಶ್ನೆಗಳೊಂದಿಗೆ ನಿಮ್ಮ ಅನುಭವ ಹೇಗಿತ್ತು?',
          placeholder: 'ಕೃಷಿ ಸಲಹೆಗಳು ಮತ್ತು ಸ್ವಂತ ಪ್ರಶ್ನೆಗಳ ಕುರಿತು ಅನುಭವವನ್ನು ಟೈಪ್ ಮಾಡಿ...',
        },
        {
          id: 'history_notes',
          title: 'ಹಳೆಯ ಇತಿಹಾಸ (History) & ನನ್ನ ಬೆಳೆ ಟಿಪ್ಪಣಿಗಳು (Notes)',
          question:
            'ಹಳೆಯ ಸಂಭಾಷಣೆಗಳನ್ನು ನೋಡುವುದು/ಮುಂದುವರಿಸುವುದು ಮತ್ತು ಟಿಪ್ಪಣಿಗಳನ್ನು ಉಳಿಸುವುದು, ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ತಿದ್ದುವುದು ಹೇಗಿತ್ತು?',
          placeholder: 'ಇತಿಹಾಸ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳ ಕುರಿತು ನಿಮ್ಮ ಅನುಭವವನ್ನು ಟೈಪ್ ಮಾಡಿ...',
        },
      ],
      dictateBtn: 'ಮಾತನಾಡಿ',
      stopDictateBtn: 'ನಿಲ್ಲಿಸಿ',
      listeningHint: 'ಕೇಳಿಸುತ್ತಿದ್ದೇನೆ...',
      ratingSectionTitle: 'ಒಟ್ಟು ರೇಟಿಂಗ್ (5 ರಲ್ಲಿ)',
      ratingQuestion: 'Rythu Mitra ಅಪ್ಲಿಕೇಶನ್‌ಗೆ 5 ರಲ್ಲಿ ಎಷ್ಟು ರೇಟಿಂಗ್ ನೀಡುತ್ತೀರಿ?',
      ratingValue: (score) => `${score} / 5`,
      ratingLabels: {
        1: 'ಕಳಪೆ',
        2: 'ಸಾಧಾರಣ',
        3: 'ಚೆನ್ನಾಗಿದೆ',
        4: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ',
        5: 'ಅತ್ಯುತ್ತಮ',
      },
      improvementsTitle: 'ಸುಧಾರಿಸಬೇಕಾದ ಸ್ಥಳಗಳು / ಅಂಶಗಳು',
      improvementsQuestion:
        'ಅಪ್ಲಿಕೇಶನ್‌ನಲ್ಲಿ ಯಾವ ಭಾಗಗಳು ಅಥವಾ ಸ್ಥಳಗಳು ಸುಧಾರಿಸಬೇಕೆಂದು ನೀವು ಭಾವಿಸುತ್ತೀರಿ? ದಯವಿಟ್ಟು ನೀವೇ ಟೈಪ್ ಮಾಡಿ.',
      improvementsPlaceholder:
        'ಸುಧಾರಿಸಬೇಕಾದ ಪರದೆಗಳು, ವೈಶಿಷ್ಟ್ಯಗಳು ಅಥವಾ ಹಂತಗಳನ್ನು ನೀವೇ ಟೈಪ್ ಮಾಡಿ...',
      suggestionsTitle: 'ನಿಮ್ಮ ಸಲಹೆಗಳು',
      suggestionsQuestion:
        'Rythu Mitra ಗಾಗಿ ನಿಮಗೆ ಯಾವುದೇ ಸಲಹೆಗಳು ಅಥವಾ ಹೊಸ ಆಲೋಚನೆಗಳಿವೆಯೇ? ದಯವಿಟ್ಟು ನೀವೇ ಟೈಪ್ ಮಾಡಿ.',
      suggestionsPlaceholder:
        'ನಿಮ್ಮ ಸಲಹೆಗಳು ಅಥವಾ ಆಲೋಚನೆಗಳನ್ನು ಇಲ್ಲಿ ನೀವೇ ಟೈಪ್ ಮಾಡಿ...',
      manualOnlyNote:
        'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಾಮಾಣಿಕ ಅಭಿಪ್ರಾಯವನ್ನು ನಿಮ್ಮ ಸ್ವಂತ ಮಾತುಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ (ಇವು ಆಯ್ಕೆಗಳಲ್ಲ).',
      validation: {
        missingRating: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು 5 ನಕ್ಷತ್ರಗಳಲ್ಲಿ ರೇಟಿಂಗ್ ಆಯ್ಕೆಮಾಡಿ.',
        missingFeedback:
          'ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಂದು ವೈಶಿಷ್ಟ್ಯದ ಅನುಭವ, ಸುಧಾರಿಸಬೇಕಾದ ಅಂಶ ಅಥವಾ ಸಲಹೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ.',
      },
      submitBtn: 'ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಿ',
      cancelBtn: 'ರದ್ದು',
      successTitle: 'ನಿಮ್ಮ ವಿಮರ್ಶೆಗೆ ಧನ್ಯವಾದಗಳು!',
      successDesc: 'ನಿಮ್ಮ ವಿವರವಾದ ವಿಮರ್ಶೆ ಮತ್ತು ಸಲಹೆಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.',
      writeAnotherBtn: 'ಇನ್ನೊಂದು ವಿಮರ್ಶೆ ಬರೆಯಿರಿ',
      viewSavedBtn: 'ಉಳಿಸಿದ ವಿಮರ್ಶೆಗಳನ್ನು ನೋಡಿ',
      doneBtn: 'ಮುಚ್ಚಿ',
      emptyPastTitle: 'ಇನ್ನೂ ಯಾವುದೇ ವಿಮರ್ಶೆಗಳಿಲ್ಲ',
      emptyPastDesc:
        'ನೀವು ಸಲ್ಲಿಸಿದ ವಿಮರ್ಶೆಗಳು, 5 ರಲ್ಲಿ ರೇಟಿಂಗ್ ಮತ್ತು ಸಲಹೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
      farmerIdLabel: 'ರೈತ ಐಡಿ',
      ratingOutOfFive: 'ರೇಟಿಂಗ್',
      improvementsLabel: 'ಸುಧಾರಿಸಬೇಕಾದ ಅಂಶಗಳು',
      suggestionsLabel: 'ಸಲಹೆಗಳು',
    },
  },

  ml: {
    appName: 'Rythu Mitra',
    appTagline: 'നിങ്ങളുടെ വിളയുടെ ഉറ്റ തോഴൻ',
    loading: 'Rythu Mitra തുറക്കുന്നു...',
    freeBadge: '100% സൗജന്യ സേവനം — ലോഗിൻ അല്ലെങ്കിൽ API കീ ആവശ്യമില്ല',

    navAria: 'പ്രധാന വിഭാഗങ്ങൾ',
    tabs: {
      speak: 'സംസാരിക്കുക',
      history: 'ചരിത്രം',
      notes: 'കുറിപ്പുകൾ',
    },

    header: {
      switchFarmerTitle: 'കർഷക ഐഡി മാറ്റുക',
      changeRegionTitle: 'ഭാഷയും പ്രദേശവും മാറ്റുക',
      newConversation: 'പുതിയ സംഭാഷണം',
      newConversationAria: 'പുതിയ സംഭാഷണം തുടങ്ങുക',
      languageSelectorLabel: 'ഭാഷ',
      useLocationBtn: 'എന്റെ പ്രദേശം അനുസരിച്ച് ഭാഷ നിർദ്ദേശിക്കുക',
      locatingBtn: 'പ്രദേശം പരിശോധിക്കുന്നു...',
      languageLockTitle: 'ലോഗിൻ ചെയ്തിരിക്കുമ്പോൾ ഭാഷ മാറ്റാൻ കഴിയില്ല',
      languageLockMessage: (langName, stateName) =>
        `നിങ്ങൾ എന്തിനാണ് ഭാഷ മാറ്റാൻ ആഗ്രഹിക്കുന്നത്? നിങ്ങൾ ${langName}${
          stateName ? ` (${stateName})` : ''
        } മേഖലയിൽ ഉൾപ്പെടുന്നയാളാണ്; അതിനാൽ നിങ്ങളുടെ പ്രശ്നം പരിഹരിക്കുന്നതുവരെ ഈ ഭാഷയിൽ തന്നെ തുടരുക. അല്ലെങ്കിൽ ദയവായി ലോഗ് ഔട്ട് ചെയ്യുക.`,
      languageLockContinueBtn: (langName) => `${langName} ഭാഷയിൽ തുടരുക`,
      languageLockLogoutBtn: 'ലോഗ് ഔട്ട് ചെയ്യുക',
    },

    locationPrompt: {
      askUseStateLanguage: (stateName, langNative) =>
        `നിങ്ങൾ ${stateName} പ്രദേശത്താണെന്ന് തോന്നുന്നു. ${langNative} ഭാഷ ഉപയോഗിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?`,
      yesUseLanguage: (langNative) => `അതെ, ${langNative} ഉപയോഗിക്കുക`,
      noContinueEnglish: 'വേണ്ട, English-ൽ തുടരുക',
      chooseAnother: 'മറ്റൊരു ഭാഷ തിരഞ്ഞെടുക്കുക',
      ambiguousTitle: (stateName) =>
        stateName
          ? `നിങ്ങൾ ബഹുഭാഷാ / അതിർത്തി പ്രദേശത്താണ് (${stateName}). ദയവായി നിങ്ങൾക്ക് സൗകര്യപ്രദമായ ഭാഷ സ്വയം തിരഞ്ഞെടുക്കുക.`
          : 'പ്രദേശത്തെ ഭാഷ കൃത്യമായി കണ്ടെത്താനായില്ല. ദയവായി താഴെ നിന്ന് ഭാഷ തിരഞ്ഞെടുക്കുക.',
      permissionDeniedNotice:
        'ലൊക്കേഷൻ അനുമതി നൽകിയില്ല. സാരമില്ല — എപ്പോൾ വേണമെങ്കിലും മുകളിൽ നിന്ന് ഭാഷ മാറ്റാം.',
      unavailableNotice:
        'ഈ ഉപകരണത്തിൽ ലൊക്കേഷൻ ലഭ്യമല്ല. താഴെ നിന്ന് നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കാം.',
      privacyNote:
        'ഐച്ഛികം: നിങ്ങൾ ആവശ്യപ്പെടുമ്പോൾ മാത്രമേ ഏകദേശ സംസ്ഥാനം നോക്കൂ; കൃത്യമായ GPS വിവരങ്ങൾ സേവ് ചെയ്യുകയോ പുറത്തേക്ക് അയയ്ക്കുകയോ ഇല്ല.',
    },

    setup: {
      chooseLangHeading: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
      chooseLangSub:
        'തുടക്കത്തിൽ English ആയിരിക്കും. വേണമെങ്കിൽ മലയാളം അല്ലെങ്കിൽ മറ്റ് ദക്ഷിണേന്ത്യൻ ഭാഷകൾ തിരഞ്ഞെടുക്കാം.',
      newFarmerTitle: 'പുതിയ കർഷക ഐഡി നേടുക',
      newFarmerDesc:
        'നിങ്ങളുടെ ചോദ്യങ്ങളും കുറിപ്പുകളും ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാൻ 5 അല്ലെങ്കിൽ 6 അക്ക ഐഡി ലഭിക്കും.',
      createRandomBtn: 'പുതിയ ഐഡി ഉണ്ടാക്കുക (Random ID)',
      orCustomLabel: 'അല്ലെങ്കിൽ ഇഷ്ടമുള്ള 5–6 അക്ക ഐഡി നൽകുക:',
      customPlaceholder: 'ഉദാ: 48291',
      createBtn: 'ഉണ്ടാക്കുക',
      existingTitle: 'മുൻപേ കർഷക ഐഡി ഉണ്ടോ?',
      existingPlaceholder: 'നിങ്ങളുടെ 5 അല്ലെങ്കിൽ 6 അക്ക ഐഡി',
      openBtn: 'തുറക്കുക',
      reassignedNotice: (oldId, newId) =>
        `നിങ്ങൾ നൽകിയ ഐഡി (${oldId}) മറ്റൊരാളുടേതാണ്. അതിനാൽ നിങ്ങൾക്ക് പുതിയ ഐഡി ${newId} നൽകിയിരിക്കുന്നു.`,
      yourFarmerIdLabel: 'നിങ്ങളുടെ കർഷക ഐഡി (സൂക്ഷിച്ചുവെക്കുക):',
      regionHeading: 'നിങ്ങളുടെ പ്രദേശം / പ്രാദേശിക കൃഷി പദങ്ങൾ തിരഞ്ഞെടുക്കുക',
      regionSub:
        'നാടൻ കൃഷി വാക്കുകൾ മനസ്സിലാക്കാൻ ഇത് സഹായിക്കും. (ശബ്ദം സാധാരണ മലയാളത്തിലാണ് കേൾക്കുക.)',
      continueBtn: 'സഹായിയിലേക്ക് കടക്കുക',
      errors: {
        randomFailed: 'പുതിയ ഐഡി ഉണ്ടാക്കാനായില്ല.',
        registerFailed: 'ഈ ഐഡി രജിസ്റ്റർ ചെയ്യാനായില്ല.',
        notFound: 'പരിശോധന പരാജയപ്പെട്ടു. നിങ്ങളുടെ കർഷക ഐഡി, സുരക്ഷാ ചോദ്യം, ഉത്തരം എന്നിവ പരിശോധിക്കുക.',
        verifyFailed: 'പരിശോധന പരാജയപ്പെട്ടു. നിങ്ങളുടെ കർഷക ഐഡി, സുരക്ഷാ ചോദ്യം, ഉത്തരം എന്നിവ പരിശോധിക്കുക.',
        lockedOut: (seconds) =>
          `നിരവധി തവണ തെറ്റായ ഉത്തരം നൽകിയിരിക്കുന്നു. ദയവായി ${seconds} സെക്കൻഡ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.`,
        missingAnswer: 'ദയവായി ഒരു സുരക്ഷാ ചോദ്യം തിരഞ്ഞെടുത്ത് കുറഞ്ഞത് 2 അക്ഷരങ്ങളുള്ള ഉത്തരം നൽകുക.',
        saveRegionFailed: 'പ്രദേശ വിവരം സേവ് ചെയ്യാനായില്ല.',
        invalidPin: 'ദയവായി ശരിയായ 4 അക്ക PIN നൽകുക.',
        pinMismatch: 'PIN ഉം സ്ഥിരീകരണ PIN ഉം പൊരുത്തപ്പെടുന്നില്ല.',
        pinReentryMismatch: 'രണ്ടാമത്തെ സുരക്ഷാ പരിശോധന പരാജയപ്പെട്ടു. അതേ 4 അക്ക PIN വീണ്ടും നൽകുക.',
      },
      pin: {
        farmerIdLabel: 'നിങ്ങളുടെ കർഷക ഐഡി (5–6 അക്കങ്ങൾ)',
        generateRandomBtn: 'റാൻഡം ഐഡി',
        createPinLabel: '4 അക്ക PIN നിർമ്മിക്കുക',
        createPinPlaceholder: '4 അക്കങ്ങൾ (ഉദാ: 1234)',
        confirmPinLabel: '4 അക്ക PIN സ്ഥിരീകരിക്കുക',
        confirmPinPlaceholder: 'വീണ്ടും 4 അക്കങ്ങൾ',
        pinMismatchHint: 'PIN പൊരുത്തപ്പെടുന്നില്ല.',
        pinMatchedHint: 'PIN പൊരുത്തപ്പെട്ടു.',
        continueToSecondCheckBtn: 'തുടരുക',
        secondCheckTitle: 'രണ്ടാമത്തെ സുരക്ഷാ പരിശോധന',
        secondCheckDesc: 'കൂടുതൽ സുരക്ഷയ്ക്കായി, അക്കൗണ്ട് സേവ് ചെയ്യുന്നതിന് മുൻപ് നിങ്ങളുടെ 4 അക്ക PIN വീണ്ടും നൽകുക.',
        reenterPinLabel: '4 അക്ക PIN വീണ്ടും നൽകുക',
        completeSignupBtn: 'രജിസ്ട്രേഷൻ പൂർത്തിയാക്കുക',
        backBtn: 'തിരികെ',
        signupSuccessNotice: (rythuId) =>
          `അക്കൗണ്ട് സുരക്ഷിതമായി നിർമ്മിച്ചു! നിങ്ങളുടെ കർഷക ഐഡി ${rythuId}. താഴെ നിങ്ങളുടെ കർഷക ഐഡിയും 4 അക്ക PIN ഉം നൽകി ലോഗിൻ ചെയ്യുക.`,
        loginPinLabel: 'നിങ്ങളുടെ 4 അക്ക PIN നൽകുക',
        loginPinPlaceholder: '4 അക്ക PIN',
        loginBtn: 'പരിശോധിച്ച് ലോഗിൻ ചെയ്യുക',
        forgotPinBtn: 'PIN മറന്നോ? സുരക്ഷാ ചോദ്യത്തിലൂടെ മാറ്റുക',
        resetPinTitle: '4 അക്ക PIN മാറ്റുക',
        newPinLabel: 'പുതിയ 4 അക്ക PIN',
        resetPinBtn: 'പുതിയ PIN സേവ് ചെയ്യുക',
        resetPinSuccessNotice: 'നിങ്ങളുടെ 4 അക്ക PIN അപ്ഡേറ്റ് ചെയ്തു. പുതിയ PIN ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക.',
        legacyBannerTitle: 'പുതിയ 4 അക്ക PIN ലോഗിൻ ലഭ്യമാണ്',
        legacyBannerDesc:
          'മുമ്പ് രജിസ്റ്റർ ചെയ്ത കർഷകർക്ക് ഇത് നിർബന്ധമല്ല, എങ്കിലും സുരക്ഷിതവും വേഗത്തിലുള്ളതുമായ ലോഗിനിനായി 4 അക്ക PIN സെറ്റ് ചെയ്യാൻ നിർദ്ദേശിക്കുന്നു.',
        legacySetupBtn: '4 അക്ക PIN സെറ്റ് ചെയ്യുക',
        legacyDismissBtn: 'പിന്നീട്',
        setupSuccessBanner: '4 അക്ക PIN സജ്ജമാക്കി! അടുത്ത തവണ നിങ്ങളുടെ കർഷക ഐഡിയും 4 അക്ക PIN ഉം ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യാം.',
        cancelBtn: 'റദ്ദാക്കുക',
        legacyLoginToggleBtn: 'PIN ഇല്ലാത്ത പഴയ അക്കൗണ്ടാണോ? സുരക്ഷാ ചോദ്യം വഴി ലോഗിൻ ചെയ്യുക',
        usePinLoginBtn: 'പകരം 4 അക്ക PIN ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക',
      },
      security: {
        questionLabel: 'നിങ്ങളുടെ സുരക്ഷാ ചോദ്യം തിരഞ്ഞെടുക്കുക',
        loginQuestionLabel: 'രജിസ്റ്റർ ചെയ്ത സുരക്ഷാ ചോദ്യം',
        selectQuestionLabel: 'നിങ്ങൾ രജിസ്റ്റർ ചെയ്ത സുരക്ഷാ ചോദ്യം തിരഞ്ഞെടുക്കുക',
        answerLabel: 'നിങ്ങളുടെ ഉത്തരം',
        answerPlaceholder: 'ഉദാ: പാലക്കാട് അല്ലെങ്കിൽ നെല്ല്',
        loginAnswerPlaceholder: 'നിങ്ങളുടെ ഉത്തരം നൽകുക',
        rememberNote:
          'പ്രധാനം: ഈ ചോദ്യവും ഉത്തരവും ഓർത്തുവെക്കുക. അടുത്ത തവണ കർഷക ഐഡി തുറക്കാൻ ഇത് ആവശ്യമാണ്.',
        localSecurityNote:
          'ശ്രദ്ധിക്കുക: നിങ്ങളുടെ ഉത്തരം സാധാരണ ടെക്സ്റ്റായിട്ടല്ല, സുരക്ഷിത ഹാഷ് രൂപത്തിലാണ് ഈ ബ്രൗസറിൽ സൂക്ഷിക്കുന്നത്.',
        sameScriptHint:
          'നിങ്ങൾ മലയാളം അല്ലെങ്കിൽ ഇംഗ്ലീഷ് ഏത് ഭാഷയിലാണോ ഉത്തരം ടൈപ്പ് ചെയ്യുന്നത് അതേ ഭാഷയിൽ തന്നെയാണ് ഇത് സൂക്ഷിക്കുന്നത്. ലോഗിൻ ചെയ്യുമ്പോഴും അതേ ഭാഷയിൽ ടൈപ്പ് ചെയ്യുക.',
        verifyBtn: 'പരിശോധിച്ച് തുറക്കുക',
        questions: {
          village: 'നിങ്ങളുടെ ഗ്രാമത്തിന്റെയോ നാടിന്റെയോ പേരെന്താണ്?',
          first_crop: 'നിങ്ങൾ പ്രധാനമായും കൃഷി ചെയ്യുന്ന വിള ഏതാണ്?',
          mother_name: 'നിങ്ങളുടെ അമ്മയുടെ പേരെന്താണ്?',
          school: 'നിങ്ങൾ പഠിച്ച ആദ്യത്തെ സ്കൂളിന്റെ പേരെന്താണ്?',
        },
      },
    },

    welcome: {
      promptHeading: 'നിങ്ങളുടെ കൃഷി പ്രശ്നം മലയാളത്തിൽ പറയൂ',
      promptHint:
        'മൈക്കിൽ തൊട്ട് സംസാരിക്കുക, വാചകം പരിശോധിച്ച ശേഷം "സ്ഥിരീകരിച്ച് അയയ്ക്കുക" അമർത്തുക.',
    },

    mic: {
      start: 'സംസാരിക്കുക',
      stop: 'നിർത്തുക',
      startAria: 'സംസാരിക്കാൻ തുടങ്ങുക',
      stopAria: 'റെക്കോർഡിംഗ് നിർത്തുക',
      listeningBadge: 'കേൾക്കുന്നു...',
      readyBadge: 'മൈക്രോഫോൺ തയ്യാറാണ്',
      processingBadge: 'മറുപടി തയ്യാറാക്കുന്നു...',
      retryBtn: 'വീണ്ടും ശ്രമിക്കുക',
      expectingLangLabel: (nativeName, locale) =>
        `ശബ്ദ തിരിച്ചറിയൽ ഭാഷ: ${nativeName} (${locale})`,
      districtClaimNote:
        'ബ്രൗസർ ശബ്ദ തിരിച്ചറിയൽ ഭാഷാ തലത്തിലാണ് (${locale}) പ്രവർത്തിക്കുന്നത്; പ്രാദേശിക പദങ്ങൾ പ്രത്യേക നിഘണ്ടു വഴി മനസ്സിലാക്കുന്നു.',
      speechPrivacyNote:
        'വോയ്സ് ഇൻപുട്ട് നിങ്ങളുടെ ബ്രൗസറിന്റെ സ്പീച്ച് റെക്കഗ്നിഷൻ ഉപയോഗിക്കുന്നു; ഇത് മൈക്രോഫോൺ ഓഡിയോ ബ്രൗസറിന്റെ സ്പീച്ച് സേവനം വഴി പ്രോസസ്സ് ചെയ്തേക്കാം. ആവശ്യമെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യാവുന്നതാണ്.',
      errors: {
        PERMISSION_DENIED:
          'മൈക്രോഫോൺ അനുമതി നൽകുക. ബ്രൗസർ സെറ്റിംഗ്സിൽ അനുമതി കൊടുക്കുക.',
        NO_SPEECH: 'ശബ്ദം കേട്ടില്ല. വ്യക്തമായി സംസാരിച്ച് വീണ്ടും ശ്രമിക്കുക.',
        UNCLEAR_SPEECH:
          'ചുറ്റുമുള്ള ശബ്ദം കാരണം വ്യക്തമായില്ല. ശാന്തമായ സ്ഥലത്ത് നിന്ന് വീണ്ടും ശ്രമിക്കുക.',
        UNSUPPORTED:
          'ഈ ബ്രൗസറിൽ വോയ്സ് സൗകര്യം ലഭ്യമല്ല. താഴെ ടൈപ്പ് ചെയ്ത് അയയ്ക്കുക.',
        LOCALE_UNSUPPORTED:
          'തിരഞ്ഞെടുത്ത ഭാഷയ്ക്ക് ബ്രൗസർ ശബ്ദ തിരിച്ചറിയൽ ലഭ്യമല്ല. താഴെ ടൈപ്പ് ചെയ്യുക.',
        MIC_BUSY:
          'മൈക്രോഫോൺ ഇപ്പോൾ ഉപയോഗത്തിലാണ്. അല്പസമയത്തിന് ശേഷം ശ്രമിക്കുക.',
        RECOGNITION_ERROR:
          'ശബ്ദം തിരിച്ചറിയുന്നതിൽ തടസ്സം നേരിട്ടു. വീണ്ടും ശ്രമിക്കുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക.',
        LOW_CONFIDENCE:
          'ശബ്ദം കാരണം ചില വാക്കുകൾ അവ്യക്തമാകാം. അയയ്ക്കുന്നതിന് മുൻപ് താഴെ പരിശോധിക്കുക.',
      },
    },

    verifier: {
      listeningHint:
        'കേൾക്കുന്നു... നിങ്ങൾ പറയുന്നത് ഇവിടെ വരും. കഴിഞ്ഞാൽ "സ്ഥിരീകരിച്ച് അയയ്ക്കുക" അമർത്തുക.',
      reviewHint: 'പരിശോധിക്കുക — ആവശ്യമെങ്കിൽ തിരുത്തി അയയ്ക്കുക',
      placeholderListening:
        'മലയാളത്തിൽ സംസാരിക്കുക... ചെറിയ ഇടവേളകളിൽ റെക്കോർഡിംഗ് നിൽക്കില്ല.',
      inputAria: 'പറഞ്ഞ വാചകം പരിശോധിക്കുക',
      nowSpeakingPrefix: 'ഇപ്പോൾ കേൾക്കുന്നത്:',
      continuousNote:
        'നിങ്ങൾ നിർത്തുന്നതുവരെ റെക്കോർഡിംഗ് തുടരും. ശരിയാണെങ്കിൽ "സ്ഥിരീകരിച്ച് അയയ്ക്കുക" അമർത്തുക.',
      editNote:
        '"കേൾക്കുക" അമർത്തി കേട്ടുനോക്കാം അല്ലെങ്കിൽ മുകളിൽ തിരുത്തി അയയ്ക്കാം.',
      clearAndRetry: 'മായ്ച്ച് വീണ്ടും പറയുക',
      confirmAndSend: 'സ്ഥിരീകരിച്ച് അയയ്ക്കുക',
    },

    fallbackInput: {
      toggleBtn: 'അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക',
      placeholder: 'നിങ്ങളുടെ കൃഷി സംശയം ഇവിടെ ടൈപ്പ് ചെയ്യുക...',
      inputAria: 'നിങ്ങളുടെ കൃഷി സംശയം ടൈപ്പ് ചെയ്യുക',
      sendAria: 'അയയ്ക്കുക',
    },

    speaker: {
      listen: 'കേൾക്കുക',
      replay: 'വീണ്ടും കേൾക്കുക',
      stop: 'നിർത്തുക',
      preparing: 'ശബ്ദം തയ്യാറാകുന്നു...',
      stopAria: 'ശബ്ദം നിർത്തുക',
      speakingPrefix: (nativeName) => `${nativeName} ഭാഷയിൽ കേൾക്കുന്നു...`,
    },

    tts: {
      UNSUPPORTED:
        'ഈ ബ്രൗസറിൽ ശബ്ദ സൗകര്യം ഇല്ല. മുകളിൽ കാണുന്ന നിർദ്ദേശം വായിക്കുക.',
      NO_REGIONAL_VOICE: (nativeName) =>
        `നിങ്ങളുടെ ബ്രൗസറിൽ ${nativeName} ശബ്ദമില്ല, ന്യൂറൽ ശബ്ദ സർവറും ലഭ്യമല്ല. സ്ക്രീനിലെ മറുപടി വായിക്കുക.`,
      FALLBACK_NOTICE: (nativeName) =>
        `സ്വാഭാവിക ${nativeName} ന്യൂറൽ ശബ്ദ സർവർ ലഭ്യമല്ലാത്തതിനാൽ ബ്രൗസറിന്റെ സാധാരണ ശബ്ദം ഉപയോഗിക്കുന്നു.`,
      AUTOPLAY_BLOCKED:
        'ഓട്ടോമാറ്റിക് ശബ്ദം ബ്രൗസർ തടഞ്ഞു. കേൾക്കാൻ "കേൾക്കുക" ബട്ടൺ അമർത്തുക.',
      PLAYBACK_FAILED:
        'ശബ്ദം പ്ലേ ചെയ്യാൻ കഴിഞ്ഞില്ല. മുകളിലെ നിർദ്ദേശം വായിക്കുക.',
    },

    assistantView: {
      farmerLabel: 'നിങ്ങൾ',
      assistantLabel: 'റൈതു മിത്ര',
      chooseOptionHint:
        'താഴെ നിന്ന് ഒന്ന് തിരഞ്ഞെടുക്കുക (അല്ലെങ്കിൽ സംസാരിക്കുക / ടൈപ്പ് ചെയ്യുക):',
      officialLinksTitle: 'ഔദ്യോഗിക സർക്കാർ വെബ്സൈറ്റുകളും ലിങ്കുകളും:',
      saveToNotesBtn: 'കുറിപ്പിൽ സൂക്ഷിക്കുക',
      savedToNotesBtn: 'കുറിപ്പിൽ സൂക്ഷിച്ചു',
      sidePanelTitle: 'സംസാരിച്ചോ ടൈപ്പ് ചെയ്തോ മറുപടി നൽകുക',
      sidePanelSub: 'നിങ്ങൾ സ്ഥിരീകരിക്കുന്നതുവരെ റെക്കോർഡിംഗ് തുടരും',
      newChatBtn: 'പുതിയ സംഭാഷണം',
      languageBadge: (langName, regionLabel) =>
        regionLabel ? `${langName} • ${regionLabel}` : langName,
    },

    customQuestion: {
      title: 'സ്വന്തം ചോദ്യം (Custom Question)',
      triggerBtn: 'മറ്റൊരു ചോദ്യം ചോദിക്കുക',
      closeBtn: 'അടയ്ക്കുക',
      hint: 'നൽകിയ ഓപ്ഷനുകൾക്ക് പുറമെ മറ്റൊരു സംശയം ഉണ്ടെങ്കിൽ, സംസാരിച്ചോ ടൈപ്പ് ചെയ്തോ സംഭാഷണം തുടരുക.',
      speakBtn: 'സംസാരിച്ച് ചോദിക്കുക',
      stopSpeakBtn: 'നിർത്തുക',
      placeholder: 'നിങ്ങളുടെ ചോദ്യം ഇവിടെ ടൈപ്പ് ചെയ്യുക...',
      inputAria: 'നിങ്ങളുടെ സ്വന്തം ചോദ്യം ടൈപ്പ് ചെയ്യുക',
      sendBtn: 'ചോദ്യം അയയ്ക്കുക',
      customBadge: 'സ്വന്തം ചോദ്യം',
    },

    history: {
      title: 'പഴയ സംഭാഷണങ്ങൾ',
      subtitle:
        'മുൻപ് നടത്തിയ സംഭാഷണങ്ങൾ അതത് ഭാഷയിൽ തന്നെ കണ്ട് തുടരാം',
      clearAllBtn: 'ചരിത്രം മായ്ക്കുക',
      localNotice:
        'ശ്രദ്ധിക്കുക: കർഷക ഐഡി, ചരിത്രം, കുറിപ്പുകൾ എന്നിവ ഈ ബ്രൗസറിൽ മാത്രമേ സൂക്ഷിക്കൂ.',
      emptyTitle: 'പഴയ ചരിത്രമില്ല',
      emptyDesc:
        'നിങ്ങൾ ചോദിക്കുന്ന ഓരോ സംഭാഷണവും അതത് ഭാഷയിൽ ഇവിടെ സൂക്ഷിക്കും.',
      speakNowBtn: 'ഇപ്പോൾ സംസാരിക്കുക',
      firstQuestionLabel: 'ആദ്യ ചോദ്യം:',
      latestAnswerLabel: 'അവസാന മറുപടി:',
      questionsCount: (count) => `${count} ചോദ്യങ്ങൾ`,
      savedInNotes: 'കുറിപ്പിലുണ്ട്',
      saveNote: 'കുറിപ്പാക്കുക',
      openBtn: 'തുറക്കുക',
      continueBtn: 'തുടരുക',
      originalLangTag: (nativeName) => `${nativeName}-ൽ സൂക്ഷിച്ചത്`,
      today: 'ഇന്ന്',
      yesterday: 'ഇന്നലെ',
      intents: {
        CROP_LOSS_COMPENSATION: 'വിളനാശ നഷ്ടപരിഹാരം / സഹായം',
        GOVERNMENT_SCHEMES: 'സർക്കാർ പദ്ധതികൾ / സബ്സിഡി',
        CROP_DISEASE: 'വിള രോഗം / കീട നിയന്ത്രണം',
        CROP_DIVERSIFICATION_AND_RISK_PLANNING: 'ബദൽ വിള & ഭാവി മുൻകരുതൽ',
        GENERAL_AGRICULTURE: 'പൊതു കൃഷി നിർദ്ദേശങ്ങൾ',
      },
    },

    notes: {
      title: 'എന്റെ കൃഷി കുറിപ്പുകൾ',
      subtitle:
        'റൈതു മിത്ര നിർദ്ദേശങ്ങളും നിങ്ങളുടെ കൃഷി കാര്യങ്ങളും ഇവിടെ സൂക്ഷിക്കുക',
      localNotice:
        'ശ്രദ്ധിക്കുക: കുറിപ്പുകൾ ഈ ബ്രൗസറിൽ മാത്രമേ സൂക്ഷിക്കൂ.',
      addTitle: 'പുതിയ കുറിപ്പ് എഴുതുക അല്ലെങ്കിൽ പറയുക',
      dictateStart: 'പറഞ്ഞ് കുറിപ്പ് എഴുതുക',
      dictateStop: 'റെക്കോർഡിംഗ് നിർത്തുക',
      dictatingPrefix: 'കേൾക്കുന്നു...',
      dictatingPrompt: 'നിങ്ങളുടെ കുറിപ്പ് പറയുക',
      placeholder: 'ഉദാഹരണം: നാളെ രാവിലെ പാടത്തെ വെള്ളച്ചാലുകൾ ശരിയാക്കണം...',
      inputAria: 'പുതിയ കുറിപ്പ് വിവരങ്ങൾ',
      saveBtn: 'കുറിപ്പ് സേവ് ചെയ്യുക',
      emptyTitle: 'കുറിപ്പുകളൊന്നും സേവ് ചെയ്തിട്ടില്ല',
      emptyDesc:
        'ഉപദേശത്തിലെ "കുറിപ്പിൽ സൂക്ഷിക്കുക" അമർത്തുക അല്ലെങ്കിൽ മുകളിൽ പുതിയ കുറിപ്പ് എഴുതുക.',
      aiSource: 'റൈതു മിത്ര ഉപദേശം',
      farmerSource: 'എന്റെ സ്വന്തം കുറിപ്പ്',
      questionPrefix: 'ചോദ്യം:',
      saveEditBtn: 'സേവ്',
      cancelBtn: 'റദ്ദാക്കുക',
      editBtn: 'തിരുത്തുക',
      deleteBtn: 'കളയുക',
      cropTags: ['നെല്ല്', 'മുളക്', 'പരുത്തി', 'നിലക്കടല', 'ചോളം', 'മറ്റുള്ളവ'],
    },

    review: {
      buttonLabel: 'അവലോകനം (Review)',
      footerHint: 'എല്ലാ ഫീച്ചറുകളെക്കുറിച്ചുമുള്ള അനുഭവവും നിർദ്ദേശങ്ങളും പങ്കിടുക',
      modalTitle: 'ആപ്പ് അവലോകനം (Review)',
      modalSubtitle:
        'ഏത് രൂപത്തിലും നിങ്ങൾക്ക് അവലോകനം നൽകാം — ഏത് ഭാഷയിലും സ്വന്തമായി ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ സംസാരിച്ച് രേഖപ്പെടുത്തുക.',
      closeAria: 'അവലോകന ഫോം അടയ്ക്കുക',
      writeTab: 'അവലോകനം എഴുതുക',
      pastTab: (count) => `സേവ് ചെയ്ത അവലോകനങ്ങൾ (${count})`,
      featureSectionTitle: 'ഓരോ ഫീച്ചറിലുമുള്ള നിങ്ങളുടെ അനുഭവം എങ്ങനെയായിരുന്നു?',
      featureSectionHint:
        'Rythu Mitra-യിൽ നിങ്ങൾ ഉപയോഗിച്ച ഫീച്ചറുകളെക്കുറിച്ച് സ്വയം ടൈപ്പ് ചെയ്യുക (അല്ലെങ്കിൽ സംസാരിക്കുക).',
      features: [
        {
          id: 'language_region',
          title: 'ഭാഷ തിരഞ്ഞെടുക്കൽ, ലൊക്കേഷൻ നിർദ്ദേശം & പ്രാദേശിക പദങ്ങൾ',
          question:
            'ഭാഷ തിരഞ്ഞെടുക്കുന്നതിലും ലൊക്കേഷൻ നിർദ്ദേശത്തിലും പ്രാദേശിക കാർഷിക പദങ്ങളിലുമുള്ള നിങ്ങളുടെ അനുഭവം എങ്ങനെയായിരുന്നു?',
          placeholder: 'ഭാഷയും പ്രാദേശിക പദങ്ങളും സംബന്ധിച്ച അനുഭവം ടൈപ്പ് ചെയ്യുക...',
        },
        {
          id: 'farmer_auth',
          title: 'കർഷക ഐഡി, 4-അക്ക PIN & ലോഗിൻ സുരക്ഷ',
          question:
            'കർഷക ഐഡി ഉണ്ടാക്കുന്നതിലും ലോഗിൻ ചെയ്യുന്നതിലും 4-അക്ക PIN, സുരക്ഷാ ചോദ്യം എന്നിവയിലുമുള്ള അനുഭവം എങ്ങനെയായിരുന്നു?',
          placeholder: 'കർഷക ഐഡിയും PIN ലോഗിനും സംബന്ധിച്ച അനുഭവം ടൈപ്പ് ചെയ്യുക...',
        },
        {
          id: 'voice_input_draft',
          title: 'ശബ്ദത്തിലൂടെ സംസാരിക്കൽ, ഡ്രാഫ്റ്റ് തിരുത്തൽ & ടൈപ്പിംഗ്',
          question:
            'മൈക്കിലൂടെ സംസാരിക്കുന്നതിലും പറഞ്ഞത് പരിശോധിച്ച് തിരുത്തുന്നതിലും ചോദ്യങ്ങൾ ടൈപ്പ് ചെയ്യുന്നതിലുമുള്ള അനുഭവം എങ്ങനെയായിരുന്നു?',
          placeholder: 'സംസാരിക്കൽ, ഡ്രാഫ്റ്റ് തിരുത്തൽ, ടൈപ്പിംഗ് അനുഭവം ടൈപ്പ് ചെയ്യുക...',
        },
        {
          id: 'voice_output',
          title: 'ശബ്ദ പ്ലേബാക്ക് (കേൾക്കുക / ഓഡിയോ ഗുണമേന്മ)',
          question:
            'മറുപടികൾ ശബ്ദമായി കേൾക്കുന്നത് (വ്യക്തത, വേഗത, ഭാഷാ ഉച്ചാരണം) എങ്ങനെയുണ്ടായിരുന്നു?',
          placeholder: 'ശബ്ദ പ്ലേബാക്കിനെക്കുറിച്ചുള്ള അനുഭവം ടൈപ്പ് ചെയ്യുക...',
        },
        {
          id: 'agri_guidance',
          title: 'കൃഷി ഉപദേശങ്ങൾ, പദ്ധതികൾ, പ്ലാനിംഗ് & സ്വന്തം ചോദ്യങ്ങൾ',
          question:
            'വിള രോഗ പരിചരണം, നഷ്ടപരിഹാരം, സർക്കാർ പദ്ധതികൾ, അടുത്ത വിള പ്ലാനിംഗ്, സ്വന്തം ചോദ്യങ്ങൾ എന്നിവയിലെ അനുഭവം എങ്ങനെയായിരുന്നു?',
          placeholder: 'കൃഷി ഉപദേശങ്ങളും സ്വന്തം ചോദ്യങ്ങളും സംബന്ധിച്ച അനുഭവം ടൈപ്പ് ചെയ്യുക...',
        },
        {
          id: 'history_notes',
          title: 'പഴയ ചരിത്രം (History) & എന്റെ കൃഷി കുറിപ്പുകൾ (Notes)',
          question:
            'പഴയ സംഭാഷണങ്ങൾ കാണാനും തുടരാനും കുറിപ്പുകൾ സേവ് ചെയ്യാനും സംസാരിച്ചോ ടൈപ്പ് ചെയ്തോ തിരുത്താനുമുള്ള അനുഭവം എങ്ങനെയായിരുന്നു?',
          placeholder: 'ചരിത്രവും കുറിപ്പുകളും സംബന്ധിച്ച അനുഭവം ടൈപ്പ് ചെയ്യുക...',
        },
      ],
      dictateBtn: 'സംസാരിക്കുക',
      stopDictateBtn: 'നിർത്തുക',
      listeningHint: 'കേൾക്കുന്നു...',
      ratingSectionTitle: 'മൊത്തത്തിലുള്ള റേറ്റിംഗ് (5-ൽ)',
      ratingQuestion: 'Rythu Mitra ആപ്പിന് 5-ൽ എത്ര റേറ്റിംഗ് നൽകും?',
      ratingValue: (score) => `${score} / 5`,
      ratingLabels: {
        1: 'മോശം',
        2: 'തരക്കേടില്ല',
        3: 'നല്ലത്',
        4: 'വളരെ നല്ലത്',
        5: 'മികച്ചത്',
      },
      improvementsTitle: 'മെച്ചപ്പെടുത്തേണ്ട സ്ഥലങ്ങൾ / ഭാഗങ്ങൾ',
      improvementsQuestion:
        'ആപ്പിലെ ഏതൊക്കെ ഭാഗങ്ങളോ ഫീച്ചറുകളോ മെച്ചപ്പെടുത്തേണ്ടതുണ്ട്? ദയവായി സ്വയം ടൈപ്പ് ചെയ്യുക.',
      improvementsPlaceholder:
        'മെച്ചപ്പെടുത്തേണ്ട സ്ക്രീനുകളോ ഫീച്ചറുകളോ ഘട്ടങ്ങളോ സ്വയം ടൈപ്പ് ചെയ്യുക...',
      suggestionsTitle: 'നിങ്ങളുടെ നിർദ്ദേശങ്ങൾ',
      suggestionsQuestion:
        'Rythu Mitra-യ്ക്കായി നിങ്ങൾക്ക് എന്തെങ്കിലും നിർദ്ദേശങ്ങളോ പുതിയ ആശയങ്ങളോ ഉണ്ടോ? ദയവായി സ്വയം ടൈപ്പ് ചെയ്യുക.',
      suggestionsPlaceholder:
        'നിങ്ങളുടെ നിർദ്ദേശങ്ങളോ ആശയങ്ങളോ ഇവിടെ സ്വയം ടൈപ്പ് ചെയ്യുക...',
      manualOnlyNote:
        'ദയവായി നിങ്ങളുടെ അഭിപ്രായം സ്വന്തം വാക്കുകളിൽ ടൈപ്പ് ചെയ്യുക (ഇവ മുൻകൂട്ടി തയ്യാറാക്കിയ ഓപ്ഷനുകളല്ല).',
      validation: {
        missingRating: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് ദയവായി 5 നക്ഷത്രങ്ങളിൽ ഒരു റേറ്റിംഗ് തിരഞ്ഞെടുക്കുക.',
        missingFeedback:
          'ദയവായി കുറഞ്ഞത് ഒരു ഫീച്ചർ അനുഭവമോ മെച്ചപ്പെടുത്തേണ്ട ഭാഗമോ നിർദ്ദേശമോ ടൈപ്പ് ചെയ്യുക.',
      },
      submitBtn: 'അവലോകനം സമർപ്പിക്കുക',
      cancelBtn: 'റദ്ദാക്കുക',
      successTitle: 'നിങ്ങളുടെ അവലോകനത്തിന് നന്ദി!',
      successDesc: 'നിങ്ങളുടെ വിശദമായ അവലോകനവും നിർദ്ദേശങ്ങളും സേവ് ചെയ്തിട്ടുണ്ട്.',
      writeAnotherBtn: 'മറ്റൊരു അവലോകനം എഴുതുക',
      viewSavedBtn: 'സേവ് ചെയ്ത അവലോകനങ്ങൾ കാണുക',
      doneBtn: 'അടയ്ക്കുക',
      emptyPastTitle: 'ഇതുവരെ അവലോകനങ്ങൾ ഒന്നുമില്ല',
      emptyPastDesc:
        'നിങ്ങൾ സമർപ്പിച്ച അവലോകനങ്ങൾ, 5-ൽ റേറ്റിംഗ്, നിർദ്ദേശങ്ങൾ എന്നിവ ഇവിടെ കാണാം.',
      farmerIdLabel: 'കർഷക ഐഡി',
      ratingOutOfFive: 'റേറ്റിംഗ്',
      improvementsLabel: 'മെച്ചപ്പെടുത്തേണ്ട ഭാഗങ്ങൾ',
      suggestionsLabel: 'നിർദ്ദേശങ്ങൾ',
    },
  },
};

export function getTranslations(languageId) {
  const normalized = normalizeLanguageId(languageId);
  return UI_TRANSLATIONS[normalized] || UI_TRANSLATIONS.en;
}

export function getLanguageSummaryLabel(languageId) {
  const cfg = getLanguageConfig(languageId);
  return `${cfg.nativeName} (${cfg.locale})`;
}
