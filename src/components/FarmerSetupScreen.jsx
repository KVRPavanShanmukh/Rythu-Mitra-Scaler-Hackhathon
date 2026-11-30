import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Hash,
  HelpCircle,
  KeyRound,
  Loader2,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import {
  isValidSecurityAnswer,
  SECURITY_QUESTIONS,
} from '../services/farmerSecurity';
import { getRegionsForLanguage } from '../services/i18n/regionalVocabulary';
import { getTranslations } from '../services/i18n/translations';
import { LanguageSelector } from './LanguageSelector';

export function FarmerSetupScreen({
  languageId = 'en',
  farmer,
  step, // 'id' | 'region'
  isBusy,
  error,
  reassignedFromId,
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
  onLookupExistingStep1,   // new: (rythuId) => Promise<{ securityQuestion, ... }>
  onSelectRegion,
}) {
  const [customId, setCustomId] = useState('');
  const [regQuestionId, setRegQuestionId] = useState(SECURITY_QUESTIONS[0].id);
  const [regAnswer, setRegAnswer] = useState('');

  // Login — two-step when MongoDB is available
  const [existingId, setExistingId] = useState('');
  const [loginStep, setLoginStep] = useState('id'); // 'id' | 'answer'
  const [fetchedQuestion, setFetchedQuestion] = useState(null); // { securityQuestion, securityQuestionLanguage }
  const [isFetchingQuestion, setIsFetchingQuestion] = useState(false);
  const [fetchQuestionError, setFetchQuestionError] = useState('');
  // Legacy fallback: question dropdown
  const [loginQuestionId, setLoginQuestionId] = useState(SECURITY_QUESTIONS[0].id);
  const [loginAnswer, setLoginAnswer] = useState('');

  const t = getTranslations(languageId);
  const regions = getRegionsForLanguage(languageId);
  const isRegAnswerValid = isValidSecurityAnswer(regAnswer);
  const isLoginAnswerValid = isValidSecurityAnswer(loginAnswer);

  const handleRandomSubmit = () => {
    onRegisterRandom({
      securityQuestion: t.setup.security.questions[regQuestionId] || regQuestionId,
      securityQuestionId: regQuestionId,
      securityQuestionKey: regQuestionId,
      securityQuestionLanguage: languageId,
      securityAnswer: regAnswer,
    });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    onRegisterCustom({
      customId,
      securityQuestion: t.setup.security.questions[regQuestionId] || regQuestionId,
      securityQuestionId: regQuestionId,
      securityQuestionKey: regQuestionId,
      securityQuestionLanguage: languageId,
      securityAnswer: regAnswer,
    });
  };

  /**
   * Step 1 of two-step login: fetch the security question from server.
   * Falls back to the dropdown (legacy localStorage) when server is unavailable.
   */
  const handleFetchQuestion = async (e) => {
    e.preventDefault();
    if (existingId.length < 5) return;
    if (!onLookupExistingStep1) {
      // No server step-1 — go straight to legacy submit
      return;
    }
    setFetchQuestionError('');
    setFetchedQuestion(null);
    setIsFetchingQuestion(true);
    try {
      const result = await onLookupExistingStep1(existingId.trim());
      if (result && result.securityQuestion) {
        setFetchedQuestion(result);
        setLoginStep('answer');
      } else {
        setFetchQuestionError(t.setup.errors.notFound || 'Farmer ID not found. Please check your ID or register.');
      }
    } catch (err) {
      setFetchQuestionError(err?.message || t.setup.errors.verifyFailed);
    } finally {
      setIsFetchingQuestion(false);
    }
  };

  const handleExistingSubmit = (e) => {
    e.preventDefault();
    if (fetchedQuestion) {
      // MongoDB two-step path: answer only, no questionId needed
      onLookupExisting({
        farmerId: existingId,
        securityAnswer: loginAnswer,
        useMongo: true,
      });
    } else {
      // Legacy localStorage path: include questionId
      onLookupExisting({
        farmerId: existingId,
        securityQuestionId: loginQuestionId,
        securityAnswer: loginAnswer,
        useMongo: false,
      });
    }
  };

  const handleResetLoginStep = () => {
    setLoginStep('id');
    setFetchedQuestion(null);
    setFetchQuestionError('');
    setLoginAnswer('');
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F4F9F4] px-4 py-8 text-[#13301E]">
      <div className="w-full max-w-xl rounded-3xl border border-[#D7E8DA] bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1B7A3E] text-white shadow-sm">
            <Sprout className="h-9 w-9" aria-hidden="true" />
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
            {/* New Farmer Registration with Security Question & Answer */}
            <div className="rounded-3xl border-2 border-[#CBE2CF] bg-[#F7FBF8] p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#13301E]">
                <Sparkles className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>{t.setup.newFarmerTitle}</span>
              </h2>
              <p className="mt-1 text-sm text-[#4B6855]">
                {t.setup.newFarmerDesc}
              </p>

              <div className="mt-4 space-y-3 rounded-2xl border border-[#DFEDE2] bg-white p-4">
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
                    onChange={(e) => setRegAnswer(e.target.value)}
                    placeholder={t.setup.security.answerPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm font-medium text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.setup.security.rememberNote}</span>
                </div>

                <p className="text-[11px] text-[#4B6855]">
                  {t.setup.security.localSecurityNote}
                </p>
                {t.setup.security.sameScriptHint && (
                  <p className="text-[11px] font-medium text-[#145E2F]">
                    {t.setup.security.sameScriptHint}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={isBusy || !isRegAnswerValid}
                onClick={handleRandomSubmit}
                className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1B7A3E] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isBusy ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Hash className="h-5 w-5" aria-hidden="true" />
                )}
                <span>{t.setup.createRandomBtn}</span>
              </button>

              <form onSubmit={handleCustomSubmit} className="mt-4 border-t border-[#DFEDE2] pt-4">
                <label
                  htmlFor="custom-farmer-id"
                  className="block text-xs font-bold text-[#4B6855]"
                >
                  {t.setup.orCustomLabel}
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="custom-farmer-id"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={customId}
                    onChange={(e) =>
                      setCustomId(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder={t.setup.customPlaceholder}
                    className="min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-white px-3.5 py-2.5 text-base font-bold tracking-widest text-[#13301E] placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isBusy || customId.length < 5 || !isRegAnswerValid}
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#1B7A3E] bg-white px-4 py-2 text-sm font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>{t.setup.createBtn}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>

            {/* Returning Farmer — two-step: ID → server fetches question → answer */}
            <div className="space-y-3 rounded-3xl border border-[#D7E8DA] bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#13301E]">
                <KeyRound className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>{t.setup.existingTitle}</span>
              </h2>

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

              {/* Step 2: Show question (server-fetched or legacy dropdown) + answer */}
              {loginStep === 'answer' && (
                <form onSubmit={handleExistingSubmit} className="space-y-3">
                  {/* ID badge + change button */}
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

                  {/* Security question display */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#4B6855]">
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.setup.security.loginQuestionLabel}
                    </label>
                    {fetchedQuestion ? (
                      /* MongoDB: show the actual stored question text */
                      <p className="mt-1.5 rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm font-semibold text-[#13301E]">
                        {fetchedQuestion.securityQuestion}
                      </p>
                    ) : (
                      /* Legacy fallback: question dropdown */
                      <select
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
                    )}
                  </div>

                  {/* Answer input */}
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
                  </div>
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
