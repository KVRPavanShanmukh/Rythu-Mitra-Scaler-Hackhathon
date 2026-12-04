import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Hash,
  HelpCircle,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RythuMitraLogo } from './RythuMitraLogo';
import {
  isValidPin,
  isValidSecurityAnswer,
  SECURITY_QUESTIONS,
} from '../services/farmerSecurity';
import { getRegionsForLanguage } from '../services/i18n/regionalVocabulary';
import { getTranslations } from '../services/i18n/translations';
import { LanguageSelector } from './LanguageSelector';

function generateCandidateFarmerId() {
  const useSixDigits = Math.random() >= 0.5;
  const min = useSixDigits ? 100000 : 10000;
  const max = useSixDigits ? 999999 : 99999;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}

function sanitizePinInput(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 4);
}

export function FarmerSetupScreen({
  languageId = 'en',
  farmer,
  step, // 'id' | 'region'
  isBusy,
  error,
  reassignedFromId,
  pendingLoginNotice = null,
  languageSwitchGuard = null,
  onDismissLanguageGuard,
  onLogout,
  onSelectLanguage,
  onRequestLocationSuggestion,
  isLocating = false,
  locationSuggestion = null,
  locationPermission = 'unset',
  onAcceptSuggestedLanguage,
  onDismissSuggestion,
  onRegisterRandom,
  onRegisterCustom,
  onLookupExisting,
  onLookupExistingStep1, // (rythuId) => Promise<{ hasPin, securityQuestion, ... }>
  onResetPin,
  onSelectRegion,
}) {
  // Signup Step 1 ('details') -> Step 2 ('reenter_pin')
  const [signupStep, setSignupStep] = useState('details');
  const [customId, setCustomId] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regConfirmPin, setRegConfirmPin] = useState('');
  const [regReenterPin, setRegReenterPin] = useState('');
  const [showRegPin, setShowRegPin] = useState(false);
  const [showReenterPin, setShowReenterPin] = useState(false);
  const [regQuestionId, setRegQuestionId] = useState(SECURITY_QUESTIONS[0].id);
  const [regAnswer, setRegAnswer] = useState('');
  const [signupLocalError, setSignupLocalError] = useState('');

  // Login — two-step: 'id' -> 'verify' (PIN or legacy security question) | 'recover_pin'
  const [existingId, setExistingId] = useState('');
  const [loginStep, setLoginStep] = useState('id');
  const [fetchedQuestion, setFetchedQuestion] = useState(null);
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false);
  const [fetchQuestionError, setFetchQuestionError] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [showLoginPin, setShowLoginPin] = useState(false);

  // Legacy fallback / security answer
  const [verifyWithQuestion, setVerifyWithQuestion] = useState(false);
  const [loginQuestionId, setLoginQuestionId] = useState(SECURITY_QUESTIONS[0].id);
  const [loginAnswer, setLoginAnswer] = useState('');

  // Forgot PIN recovery
  const [resetQuestionId, setResetQuestionId] = useState(SECURITY_QUESTIONS[0].id);
  const [resetAnswer, setResetAnswer] = useState('');
  const [resetPin, setResetPin] = useState('');
  const [resetConfirmPin, setResetConfirmPin] = useState('');
  const [resetReenterPin, setResetReenterPin] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState('');
  const [isResettingPin, setIsResettingPin] = useState(false);

  const t = getTranslations(languageId);
  const regions = getRegionsForLanguage(languageId);

  const isSignupIdValid = /^\d{5,6}$/.test(customId);
  const isRegPinValid = isValidPin(regPin);
  const isRegConfirmValid = isValidPin(regConfirmPin) && regConfirmPin === regPin;
  const isRegAnswerValid = isValidSecurityAnswer(regAnswer);
  const canContinueSignup =
    isSignupIdValid && isRegPinValid && isRegConfirmValid && isRegAnswerValid;

  const isLoginPinValid = isValidPin(loginPin);
  const isLoginAnswerValid = isValidSecurityAnswer(loginAnswer);

  // When signup completes, pre-fill the login card and prompt farmer to log in
  useEffect(() => {
    if (pendingLoginNotice?.rythuId) {
      setExistingId(pendingLoginNotice.rythuId);
      setFetchedQuestion({
        rythuId: pendingLoginNotice.rythuId,
        requiresVerification: true,
      });
      setVerifyWithQuestion(false);
      setLoginStep('verify');
      setLoginPin('');
      setLoginAnswer('');
      setFetchQuestionError('');
      setResetSuccessMsg('');
    }
  }, [pendingLoginNotice]);

  const handleGenerateRandomCandidate = () => {
    setSignupLocalError('');
    setCustomId(generateCandidateFarmerId());
  };

  const handleContinueToSecondPinCheck = (e) => {
    e.preventDefault();
    setSignupLocalError('');
    if (!isSignupIdValid) {
      setSignupLocalError(t.setup.errors.registerFailed);
      return;
    }
    if (!isRegPinValid) {
      setSignupLocalError(t.setup.errors.invalidPin);
      return;
    }
    if (regConfirmPin !== regPin) {
      setSignupLocalError(t.setup.errors.pinMismatch);
      return;
    }
    if (!isRegAnswerValid) {
      setSignupLocalError(t.setup.errors.missingAnswer);
      return;
    }
    setRegReenterPin('');
    setSignupStep('reenter_pin');
  };

  const handleCompleteSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupLocalError('');

    if (!isValidPin(regReenterPin) || regReenterPin !== regPin) {
      setSignupLocalError(t.setup.errors.pinReentryMismatch);
      return;
    }

    const submitHandler = onRegisterCustom || onRegisterRandom;
    const result = await submitHandler({
      customId,
      pin: regPin,
      confirmPin: regConfirmPin,
      reenteredPin: regReenterPin,
      securityQuestion: t.setup.security.questions[regQuestionId] || regQuestionId,
      securityQuestionId: regQuestionId,
      securityQuestionKey: regQuestionId,
      securityQuestionLanguage: languageId,
      securityAnswer: regAnswer,
    });

    if (result?.rythuId) {
      setSignupStep('details');
      setCustomId('');
      setRegPin('');
      setRegConfirmPin('');
      setRegReenterPin('');
      setRegAnswer('');
      setSignupLocalError('');
    }
  };

  const handleFetchQuestion = async (e) => {
    e.preventDefault();
    if (existingId.length < 5) return;
    if (!onLookupExistingStep1) {
      setLoginStep('verify');
      return;
    }
    setFetchQuestionError('');
    setFetchedQuestion(null);
    setResetSuccessMsg('');
    setIsFetchingQuestion(true);
    try {
      const result = await onLookupExistingStep1(existingId.trim());
      if (result && (result.ok || result.requiresVerification || result.securityQuestion || result.hasPin)) {
        setFetchedQuestion(result);
        setVerifyWithQuestion(false);
        setLoginPin('');
        setLoginAnswer('');
        setLoginStep('verify');
      } else {
        setFetchQuestionError(t.setup.errors.notFound);
      }
    } catch (err) {
      setFetchQuestionError(err?.message || t.setup.errors.verifyFailed);
    } finally {
      setIsFetchingQuestion(false);
    }
  };

  const handleExistingSubmit = (e) => {
    e.preventDefault();
    if (!verifyWithQuestion) {
      onLookupExisting({
        farmerId: existingId,
        pin: loginPin,
        useMongo: true,
        useDb: true,
      });
    } else if (fetchedQuestion) {
      onLookupExisting({
        farmerId: existingId,
        securityQuestionKey: loginQuestionId,
        securityAnswer: loginAnswer,
        useMongo: true,
        useDb: true,
      });
    } else {
      onLookupExisting({
        farmerId: existingId,
        securityQuestionId: loginQuestionId,
        securityAnswer: loginAnswer,
        useMongo: false,
        useDb: false,
      });
    }
  };

  const handleResetLoginStep = () => {
    setLoginStep('id');
    setFetchedQuestion(null);
    setVerifyWithQuestion(false);
    setFetchQuestionError('');
    setLoginPin('');
    setLoginAnswer('');
    setResetError('');
    setResetSuccessMsg('');
  };

  const handleResetPinSubmit = async (e) => {
    e.preventDefault();
    if (!onResetPin) return;
    setResetError('');
    if (!isValidSecurityAnswer(resetAnswer)) {
      setResetError(t.setup.errors.missingAnswer);
      return;
    }
    if (!isValidPin(resetPin)) {
      setResetError(t.setup.errors.invalidPin);
      return;
    }
    if (resetConfirmPin !== resetPin) {
      setResetError(t.setup.errors.pinMismatch);
      return;
    }
    if (resetReenterPin !== resetPin) {
      setResetError(t.setup.errors.pinReentryMismatch);
      return;
    }

    setIsResettingPin(true);
    try {
      await onResetPin({
        rythuId: existingId.trim(),
        securityQuestionKey: resetQuestionId,
        securityAnswer: resetAnswer,
        pin: resetPin,
        confirmPin: resetConfirmPin,
        reenteredPin: resetReenterPin,
      });
      setResetAnswer('');
      setResetPin('');
      setResetConfirmPin('');
      setResetReenterPin('');
      setLoginPin('');
      setVerifyWithQuestion(false);
      setResetSuccessMsg(t.setup.pin.resetPinSuccessNotice);
      setLoginStep('verify');
    } catch (err) {
      setResetError(err?.message || t.setup.errors.verifyFailed);
    } finally {
      setIsResettingPin(false);
    }
  };

  const isPinLoginMode = !verifyWithQuestion;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F4F9F4] px-4 py-8 text-[#13301E]">
      <div className="w-full max-w-xl rounded-3xl border border-[#D7E8DA] bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <RythuMitraLogo className="h-20 w-20 shadow-sm" />
          </div>
          <h1 className="text-3xl font-bold text-[#13301E]">{t.appName}</h1>
          <p className="mt-1 text-base font-semibold text-[#1B7A3E]">
            {t.appTagline}
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#E8F5EC] px-3.5 py-1 text-xs font-bold text-[#145E2F]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.freeBadge}</span>
          </span>
        </div>

        <div className="mt-6 rounded-3xl border border-[#DFEDE2] bg-[#F7FBF8] p-4 sm:p-5">
          <h2 className="text-center text-sm font-bold text-[#13301E] sm:text-base">
            {t.setup.chooseLangHeading}
          </h2>
          <p className="mt-0.5 mb-3 text-center text-xs text-[#4B6855]">
            {t.setup.chooseLangSub}
          </p>

          <LanguageSelector
            languageId={languageId}
            onSelectLanguage={onSelectLanguage}
            onRequestLocationSuggestion={onRequestLocationSuggestion}
            isLocating={isLocating}
            locationSuggestion={locationSuggestion}
            locationPermission={locationPermission}
            onAcceptSuggestedLanguage={onAcceptSuggestedLanguage}
            onDismissSuggestion={onDismissSuggestion}
          />

          {languageSwitchGuard && (
            <div
              role="alert"
              className="mt-3 rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-3.5 text-[#92400E]"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
                <div className="space-y-2">
                  <p className="text-xs font-bold sm:text-sm">
                    {t.header.languageLockTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-[#78350F]">
                    {t.header.languageLockMessage(
                      languageSwitchGuard.langNativeName,
                      languageSwitchGuard.stateLabel
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onDismissLanguageGuard}
                      className="rounded-xl bg-[#1B7A3E] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#145E2F]"
                    >
                      {t.header.languageLockContinueBtn(languageSwitchGuard.langNativeName)}
                    </button>
                    {onLogout && (
                      <button
                        type="button"
                        onClick={onLogout}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B] bg-white px-3.5 py-1.5 text-xs font-bold text-[#92400E] transition hover:bg-[#FEF3C7]"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.header.languageLockLogoutBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-center text-sm font-semibold text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {step === 'id' ? (
          <div className="mt-6 space-y-5">
            {/* New Farmer Registration with Farmer ID + 4-digit PIN + Security Question + Re-enter PIN */}
            <div className="rounded-3xl border-2 border-[#CBE2CF] bg-[#F7FBF8] p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#13301E]">
                <Sparkles className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>{t.setup.newFarmerTitle}</span>
              </h2>
              <p className="mt-1 text-sm text-[#4B6855]">
                {t.setup.newFarmerDesc}
              </p>

              {signupStep === 'details' ? (
                <form onSubmit={handleContinueToSecondPinCheck} className="mt-4 space-y-3 rounded-2xl border border-[#DFEDE2] bg-white p-4">
                  {/* 1. Farmer ID */}
                  <div>
                    <label
                      htmlFor="custom-farmer-id"
                      className="flex items-center gap-1.5 text-xs font-bold text-[#145E2F]"
                    >
                      <Hash className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                      <span>{t.setup.pin.farmerIdLabel}</span>
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="custom-farmer-id"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={customId}
                        onChange={(e) => {
                          setSignupLocalError('');
                          setCustomId(e.target.value.replace(/\D/g, '').slice(0, 6));
                        }}
                        placeholder={t.setup.customPlaceholder}
                        className="min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-widest text-[#13301E] placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleGenerateRandomCandidate}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#1B7A3E] bg-[#F7FBF8] px-3.5 py-2 text-xs font-bold text-[#145E2F] transition hover:bg-[#E8F5EC]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.setup.pin.generateRandomBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* 2. Create PIN & Confirm PIN */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-pin"
                        className="flex items-center justify-between text-xs font-bold text-[#145E2F]"
                      >
                        <span>{t.setup.pin.createPinLabel}</span>
                        <button
                          type="button"
                          onClick={() => setShowRegPin((prev) => !prev)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B7A3E] hover:underline"
                          aria-label={showRegPin ? 'Hide PIN' : 'Show PIN'}
                        >
                          {showRegPin ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </label>
                      <input
                        id="reg-pin"
                        type={showRegPin ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        autoComplete="new-password"
                        value={regPin}
                        onChange={(e) => {
                          setSignupLocalError('');
                          setRegPin(sanitizePinInput(e.target.value));
                        }}
                        placeholder={t.setup.pin.createPinPlaceholder}
                        className="mt-1.5 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-[0.35em] text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-confirm-pin"
                        className="block text-xs font-bold text-[#145E2F]"
                      >
                        {t.setup.pin.confirmPinLabel}
                      </label>
                      <input
                        id="reg-confirm-pin"
                        type={showRegPin ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        autoComplete="new-password"
                        value={regConfirmPin}
                        onChange={(e) => {
                          setSignupLocalError('');
                          setRegConfirmPin(sanitizePinInput(e.target.value));
                        }}
                        placeholder={t.setup.pin.confirmPinPlaceholder}
                        className="mt-1.5 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-[0.35em] text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                      />
                      {regConfirmPin.length === 4 && (
                        <p
                          className={`mt-1 text-[11px] font-semibold ${
                            isRegConfirmValid ? 'text-[#145E2F]' : 'text-red-700'
                          }`}
                        >
                          {isRegConfirmValid ? t.setup.pin.pinMatchedHint : t.setup.pin.pinMismatchHint}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 3. Security Question & Answer */}
                  <div>
                    <label
                      htmlFor="reg-security-question"
                      className="flex items-center gap-1.5 text-xs font-bold text-[#145E2F]"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                      <span>{t.setup.security.questionLabel}</span>
                    </label>
                    <select
                      id="reg-security-question"
                      value={regQuestionId}
                      onChange={(e) => setRegQuestionId(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3 py-2.5 text-sm font-semibold text-[#13301E] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    >
                      {SECURITY_QUESTIONS.map((q) => (
                        <option key={q.id} value={q.id}>
                          {t.setup.security.questions[q.id]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-security-answer"
                      className="block text-xs font-bold text-[#145E2F]"
                    >
                      {t.setup.security.answerLabel}
                    </label>
                    <input
                      id="reg-security-answer"
                      type="text"
                      autoComplete="off"
                      value={regAnswer}
                      onChange={(e) => {
                        setSignupLocalError('');
                        setRegAnswer(e.target.value);
                      }}
                      placeholder={t.setup.security.answerPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm font-medium text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.setup.security.rememberNote}</span>
                  </div>

                  {t.setup.security.sameScriptHint && (
                    <p className="text-[11px] font-medium text-[#145E2F]">
                      {t.setup.security.sameScriptHint}
                    </p>
                  )}

                  {signupLocalError && (
                    <p className="text-xs font-semibold text-red-700">{signupLocalError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isBusy || !canContinueSignup}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1B7A3E] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>{t.setup.pin.continueToSecondCheckBtn}</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                /* Step 2: Second security measurement — re-enter 4-digit PIN */
                <form onSubmit={handleCompleteSignupSubmit} className="mt-4 space-y-3 rounded-2xl border border-[#DFEDE2] bg-white p-4">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DFEDE2] bg-[#F7FBF8] px-3 py-2">
                    <span className="text-sm font-bold tracking-widest text-[#13301E]">
                      ID: {customId}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSignupLocalError('');
                        setRegReenterPin('');
                        setSignupStep('details');
                      }}
                      className="flex items-center gap-1 text-xs font-semibold text-[#1B7A3E] hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.setup.pin.backBtn}</span>
                    </button>
                  </div>

                  <div className="rounded-xl border border-[#CBE2CF] bg-[#F7FBF8] px-3.5 py-2.5">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#145E2F]">
                      <ShieldCheck className="h-4 w-4 text-[#1B7A3E]" aria-hidden="true" />
                      <span>{t.setup.pin.secondCheckTitle}</span>
                    </p>
                    <p className="mt-1 text-xs text-[#4B6855]">
                      {t.setup.pin.secondCheckDesc}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-reenter-pin"
                      className="flex items-center justify-between text-xs font-bold text-[#145E2F]"
                    >
                      <span>{t.setup.pin.reenterPinLabel}</span>
                      <button
                        type="button"
                        onClick={() => setShowReenterPin((prev) => !prev)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B7A3E] hover:underline"
                        aria-label={showReenterPin ? 'Hide PIN' : 'Show PIN'}
                      >
                        {showReenterPin ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </label>
                    <input
                      id="reg-reenter-pin"
                      type={showReenterPin ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={4}
                      autoFocus
                      autoComplete="new-password"
                      value={regReenterPin}
                      onChange={(e) => {
                        setSignupLocalError('');
                        setRegReenterPin(sanitizePinInput(e.target.value));
                      }}
                      placeholder={t.setup.pin.createPinPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-[0.35em] text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {signupLocalError && (
                    <p className="text-xs font-semibold text-red-700">{signupLocalError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isBusy || !isValidPin(regReenterPin)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1B7A3E] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    )}
                    <span>{t.setup.pin.completeSignupBtn}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Returning Farmer Login — 4-digit PIN (new) OR Security Question (previous farmers) */}
            <div className="space-y-3 rounded-3xl border border-[#D7E8DA] bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#13301E]">
                <KeyRound className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>{t.setup.existingTitle}</span>
              </h2>

              {pendingLoginNotice?.rythuId && (
                <div
                  role="status"
                  className="space-y-1 rounded-2xl border border-[#BFE0C7] bg-[#E8F5EC] px-4 py-3 text-xs font-semibold text-[#145E2F]"
                >
                  {pendingLoginNotice.reassignedFrom && (
                    <p className="text-[#92400E]">
                      {t.setup.reassignedNotice(
                        pendingLoginNotice.reassignedFrom,
                        pendingLoginNotice.rythuId
                      )}
                    </p>
                  )}
                  <p>{t.setup.pin.signupSuccessNotice(pendingLoginNotice.rythuId)}</p>
                </div>
              )}

              {resetSuccessMsg && (
                <div
                  role="status"
                  className="rounded-2xl border border-[#BFE0C7] bg-[#E8F5EC] px-4 py-3 text-xs font-semibold text-[#145E2F]"
                >
                  {resetSuccessMsg}
                </div>
              )}

              {/* Step 1: Enter Farmer ID */}
              {loginStep === 'id' && (
                <form onSubmit={handleFetchQuestion} className="space-y-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={existingId}
                    onChange={(e) => {
                      setExistingId(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setFetchQuestionError('');
                    }}
                    placeholder={t.setup.existingPlaceholder}
                    aria-label={t.setup.existingTitle}
                    className="w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-widest text-[#13301E] placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                  />
                  {fetchQuestionError && (
                    <p className="text-xs font-semibold text-red-700">{fetchQuestionError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={isFetchingQuestion || existingId.length < 5}
                    className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#145E2F] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F4824] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isFetchingQuestion ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{t.setup.security.continueBtn || 'Continue'}</span>
                  </button>
                </form>
              )}

              {/* Step 2: Verify with 4-digit PIN (new farmers) OR Security Question (previous farmers) */}
              {loginStep === 'verify' && (
                <form onSubmit={handleExistingSubmit} className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DFEDE2] bg-[#F7FBF8] px-3 py-2">
                    <span className="text-sm font-bold tracking-widest text-[#13301E]">
                      {existingId}
                    </span>
                    <button
                      type="button"
                      onClick={handleResetLoginStep}
                      className="flex items-center gap-1 text-xs font-semibold text-[#1B7A3E] hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" />
                      {t.setup.security.changeIdBtn || 'Change'}
                    </button>
                  </div>

                  {isPinLoginMode ? (
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="login-pin"
                          className="flex items-center justify-between text-xs font-bold text-[#4B6855]"
                        >
                          <span>{t.setup.pin.loginPinLabel}</span>
                          <button
                            type="button"
                            onClick={() => setShowLoginPin((prev) => !prev)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B7A3E] hover:underline"
                            aria-label={showLoginPin ? 'Hide PIN' : 'Show PIN'}
                          >
                            {showLoginPin ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            id="login-pin"
                            type={showLoginPin ? 'text' : 'password'}
                            inputMode="numeric"
                            maxLength={4}
                            autoFocus
                            autoComplete="current-password"
                            value={loginPin}
                            onChange={(e) => setLoginPin(sanitizePinInput(e.target.value))}
                            placeholder={t.setup.pin.loginPinPlaceholder}
                            className="min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-[0.35em] text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={isBusy || !isLoginPinValid}
                            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-[#145E2F] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F4824] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{t.setup.pin.loginBtn}</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-1.5">
                        {onResetPin && (
                          <button
                            type="button"
                            onClick={() => {
                              setResetError('');
                              setResetSuccessMsg('');
                              setLoginStep('recover_pin');
                            }}
                            className="text-xs font-semibold text-[#1B7A3E] hover:underline"
                          >
                            {t.setup.pin.forgotPinBtn}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setVerifyWithQuestion(true)}
                          className="text-xs font-medium text-[#4B6855] hover:text-[#145E2F] hover:underline"
                        >
                          {t.setup.pin.legacyLoginToggleBtn}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Previous/Legacy farmer without PIN: Select Security Question & Answer */
                    <>
                      <div>
                        <label
                          htmlFor="login-security-question"
                          className="flex items-center gap-1.5 text-xs font-bold text-[#4B6855]"
                        >
                          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.setup.security.selectQuestionLabel || t.setup.security.loginQuestionLabel}</span>
                        </label>
                        <select
                          id="login-security-question"
                          value={loginQuestionId}
                          onChange={(e) => setLoginQuestionId(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3 py-2.5 text-sm font-semibold text-[#13301E] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                        >
                          {SECURITY_QUESTIONS.map((q) => (
                            <option key={q.id} value={q.id}>
                              {t.setup.security.questions[q.id]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="login-security-answer"
                          className="block text-xs font-bold text-[#4B6855]"
                        >
                          {t.setup.security.answerLabel}
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            id="login-security-answer"
                            type="text"
                            autoComplete="off"
                            autoFocus
                            value={loginAnswer}
                            onChange={(e) => setLoginAnswer(e.target.value)}
                            placeholder={t.setup.security.loginAnswerPlaceholder}
                            className="min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm font-medium text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={isBusy || !isLoginAnswerValid}
                            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-[#145E2F] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F4824] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{t.setup.security.verifyBtn}</span>
                          </button>
                        </div>
                        {t.setup.security.sameScriptHint && (
                          <p className="mt-1.5 text-[11px] font-medium text-[#4B6855]">
                            {t.setup.security.sameScriptHint}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => setVerifyWithQuestion(false)}
                          className="mt-2 text-xs font-semibold text-[#1B7A3E] hover:underline"
                        >
                          {t.setup.pin.usePinLoginBtn}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}

              {/* Step 3 (Optional): Recover / Reset Forgotten 4-digit PIN using Security Question */}
              {loginStep === 'recover_pin' && (
                <form onSubmit={handleResetPinSubmit} className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DFEDE2] bg-[#F7FBF8] px-3 py-2">
                    <span className="text-sm font-bold text-[#13301E]">
                      {t.setup.pin.resetPinTitle} ({existingId})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setResetError('');
                        setLoginStep('verify');
                      }}
                      className="flex items-center gap-1 text-xs font-semibold text-[#1B7A3E] hover:underline"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      {t.setup.pin.backBtn}
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="reset-security-question"
                      className="block text-xs font-bold text-[#4B6855]"
                    >
                      {t.setup.security.selectQuestionLabel || t.setup.security.loginQuestionLabel}
                    </label>
                    <select
                      id="reset-security-question"
                      value={resetQuestionId}
                      onChange={(e) => setResetQuestionId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3 py-2.5 text-sm font-semibold text-[#13301E] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    >
                      {SECURITY_QUESTIONS.map((q) => (
                        <option key={q.id} value={q.id}>
                          {t.setup.security.questions[q.id]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    autoComplete="off"
                    value={resetAnswer}
                    onChange={(e) => setResetAnswer(e.target.value)}
                    placeholder={t.setup.security.loginAnswerPlaceholder}
                    className="w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm font-medium text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                  />

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={resetPin}
                      onChange={(e) => setResetPin(sanitizePinInput(e.target.value))}
                      placeholder={t.setup.pin.newPinLabel}
                      className="w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3 py-2 text-sm font-bold tracking-widest text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={resetConfirmPin}
                      onChange={(e) => setResetConfirmPin(sanitizePinInput(e.target.value))}
                      placeholder={t.setup.pin.confirmPinLabel}
                      className="w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3 py-2 text-sm font-bold tracking-widest text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={resetReenterPin}
                      onChange={(e) => setResetReenterPin(sanitizePinInput(e.target.value))}
                      placeholder={t.setup.pin.reenterPinLabel}
                      className="w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3 py-2 text-sm font-bold tracking-widest text-[#13301E] placeholder:text-xs placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {resetError && (
                    <p className="text-xs font-semibold text-red-700">{resetError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isResettingPin}
                    className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#145E2F] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F4824] disabled:opacity-50"
                  >
                    {isResettingPin && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{t.setup.pin.resetPinBtn}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {reassignedFromId && farmer?.id && (
              <div
                role="status"
                className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-center text-sm font-semibold text-[#92400E]"
              >
                {t.setup.reassignedNotice(reassignedFromId, farmer.id)}
              </div>
            )}

            {farmer?.id && (
              <div className="rounded-2xl border border-[#BFE0C7] bg-[#E8F5EC] px-4 py-3 text-center">
                <span className="text-xs font-bold text-[#145E2F]">
                  {t.setup.yourFarmerIdLabel}
                </span>
                <p className="mt-0.5 text-2xl font-extrabold tracking-widest text-[#13301E]">
                  {farmer.id}
                </p>
              </div>
            )}

            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#13301E]">
                <MapPin className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>{t.setup.regionHeading}</span>
              </h2>
              <p className="mt-1 text-sm text-[#4B6855]">{t.setup.regionSub}</p>

              <div className="mt-3 flex flex-col gap-3">
                {regions.map((reg) => {
                  const isCurrent = farmer?.slangId === reg.regionId;
                  return (
                    <button
                      key={reg.regionId}
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        onSelectRegion({
                          stateId: reg.stateId,
                          stateLabel: reg.stateLabel,
                          slangId: reg.regionId,
                          slangLabel: reg.shortLabel || reg.label,
                        })
                      }
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                        isCurrent
                          ? 'border-[#1B7A3E] bg-[#E8F5EC]'
                          : 'border-[#D7E8DA] bg-white hover:border-[#1B7A3E] hover:bg-[#F6FBF7]'
                      }`}
                    >
                      <div>
                        <span className="block text-base font-bold text-[#13301E]">
                          {reg.label}
                        </span>
                        <span className="mt-0.5 block text-xs font-medium text-[#4B6855]">
                          {reg.districts}
                        </span>
                        {reg.samplePhrase && (
                          <span className="mt-1.5 inline-block rounded-lg bg-[#F0F7F2] px-2.5 py-1 text-xs font-semibold text-[#1B7A3E]">
                            “{reg.samplePhrase}”
                          </span>
                        )}
                      </div>
                      <ArrowRight
                        className="h-5 w-5 shrink-0 text-[#1B7A3E]"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
