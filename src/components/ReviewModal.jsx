import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  History,
  MessageSquareHeart,
  Mic,
  PenLine,
  Send,
  Square,
  Star,
  X,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { getLanguageConfig } from '../services/i18n/languageConfig';
import { getTranslations } from '../services/i18n/translations';
import { formatLocalizedTimestamp, maskFarmerId } from '../utils/storage';

/**
 * Interactive Review Modal allowing users to review Rythu Mitra in all forms:
 * - Specific manual-input questions covering every feature in the application
 * - Overall rating out of 5 stars
 * - Strictly manual free-text fields (no preset options) for places needing improvement & suggestions
 * - Optional voice dictation alongside manual typing, in any of the 5 supported languages
 */
export function ReviewModal({
  isOpen,
  languageId = 'en',
  farmerId = '',
  screenContext = 'app',
  reviews = [],
  onSubmitReview,
  onClose,
}) {
  const t = getTranslations(languageId);
  const tr = t.review;

  const [activeSubTab, setActiveSubTab] = useState('write'); // 'write' | 'past'
  const [featureFeedback, setFeatureFeedback] = useState({});
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [improvements, setImprovements] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [activeDictationTarget, setActiveDictationTarget] = useState(null);

  const {
    isSupported: isSpeechSupported,
    isListening,
    interimTranscript,
    transcript,
    error: micError,
    clearError: clearMicError,
    resetTranscript,
    startListening,
    stopListening,
  } = useSpeechRecognition({ languageId });

  useEffect(() => {
    if (!isOpen) {
      if (isListening) stopListening();
      setActiveDictationTarget(null);
      resetTranscript();
      clearMicError();
      setFormError('');
      setSubmittedRecord(null);
      setActiveSubTab('write');
    }
  }, [clearMicError, isListening, isOpen, resetTranscript, stopListening]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isListening) stopListening();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, isOpen, onClose, stopListening]);

  useEffect(() => {
    if (!activeDictationTarget || !transcript) return;
    if (activeDictationTarget === 'improvements') {
      setImprovements(transcript);
    } else if (activeDictationTarget === 'suggestions') {
      setSuggestions(transcript);
    } else if (activeDictationTarget.startsWith('feature:')) {
      const featureId = activeDictationTarget.slice('feature:'.length);
      setFeatureFeedback((prev) => ({
        ...prev,
        [featureId]: transcript,
      }));
    }
  }, [activeDictationTarget, transcript]);

  if (!isOpen) return null;

  const handleToggleDictate = (targetKey, currentValue) => {
    setFormError('');
    if (isListening && activeDictationTarget === targetKey) {
      stopListening();
      setActiveDictationTarget(null);
      return;
    }
    if (isListening) {
      stopListening();
    }
    resetTranscript();
    clearMicError();
    setActiveDictationTarget(targetKey);
    startListening(currentValue || '');
  };

  const handleFeatureChange = (featureId, value) => {
    if (isListening && activeDictationTarget === `feature:${featureId}`) {
      stopListening();
      setActiveDictationTarget(null);
    }
    setFormError('');
    setFeatureFeedback((prev) => ({
      ...prev,
      [featureId]: value,
    }));
  };

  const handleImprovementsChange = (value) => {
    if (isListening && activeDictationTarget === 'improvements') {
      stopListening();
      setActiveDictationTarget(null);
    }
    setFormError('');
    setImprovements(value);
  };

  const handleSuggestionsChange = (value) => {
    if (isListening && activeDictationTarget === 'suggestions') {
      stopListening();
      setActiveDictationTarget(null);
    }
    setFormError('');
    setSuggestions(value);
  };

  const handleResetForm = () => {
    if (isListening) stopListening();
    setActiveDictationTarget(null);
    resetTranscript();
    clearMicError();
    setFeatureFeedback({});
    setRating(0);
    setHoverRating(0);
    setImprovements('');
    setSuggestions('');
    setFormError('');
    setSubmittedRecord(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isListening) {
      stopListening();
      setActiveDictationTarget(null);
    }

    if (rating < 1 || rating > 5) {
      setFormError(tr.validation.missingRating);
      return;
    }

    const hasAnyFeatureText = Object.values(featureFeedback).some(
      (val) => typeof val === 'string' && val.trim().length > 0
    );
    const hasImprovements = improvements.trim().length > 0;
    const hasSuggestions = suggestions.trim().length > 0;

    if (!hasAnyFeatureText && !hasImprovements && !hasSuggestions) {
      setFormError(tr.validation.missingFeedback);
      return;
    }

    const saved = onSubmitReview?.({
      farmerId,
      languageId,
      screenContext,
      featureFeedback,
      rating,
      improvements: improvements.trim(),
      suggestions: suggestions.trim(),
    });

    setFormError('');
    setSubmittedRecord(
      saved || {
        rating,
        improvements: improvements.trim(),
        suggestions: suggestions.trim(),
        featureFeedback,
      }
    );
  };

  const renderDictateButton = (targetKey, currentValue) => {
    if (!isSpeechSupported) return null;
    const isActiveField = isListening && activeDictationTarget === targetKey;
    return (
      <button
        type="button"
        onClick={() => handleToggleDictate(targetKey, currentValue)}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
          isActiveField
            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]'
            : 'border-[#CBE2CF] bg-[#F7FBF8] text-[#145E2F] hover:bg-[#E8F5EC]'
        }`}
      >
        {isActiveField ? (
          <>
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            <span>{tr.stopDictateBtn}</span>
          </>
        ) : (
          <>
            <Mic className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
            <span>{tr.dictateBtn}</span>
          </>
        )}
      </button>
    );
  };

  const displayRating = hoverRating || rating;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-[1px] sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (isListening) stopListening();
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rythu-review-modal-title"
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#CBE2CF] bg-[#F4F9F4] text-[#13301E] shadow-2xl"
      >
        {/* Sticky Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#D7E8DA] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1B7A3E]">
              <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="rythu-review-modal-title"
                className="text-lg font-extrabold text-[#13301E] sm:text-xl"
              >
                {tr.modalTitle}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4B6855] sm:text-sm">
                {tr.modalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isListening) stopListening();
              onClose();
            }}
            aria-label={tr.closeAria}
            className="rounded-xl p-1.5 text-[#4B6855] transition hover:bg-[#EEF7F0] hover:text-[#13301E]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-Navigation: Write Review vs Saved Reviews */}
        <div className="grid grid-cols-2 gap-2 border-b border-[#D7E8DA] bg-[#EEF7F0] px-5 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveSubTab('write')}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
              activeSubTab === 'write'
                ? 'bg-[#1B7A3E] text-white shadow-xs'
                : 'border border-[#D7E8DA] bg-white text-[#145E2F] hover:bg-[#E4F3E8]'
            }`}
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            <span>{tr.writeTab}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (isListening) {
                stopListening();
                setActiveDictationTarget(null);
              }
              setActiveSubTab('past');
            }}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
              activeSubTab === 'past'
                ? 'bg-[#1B7A3E] text-white shadow-xs'
                : 'border border-[#D7E8DA] bg-white text-[#145E2F] hover:bg-[#E4F3E8]'
            }`}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>{tr.pastTab(reviews.length)}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {activeSubTab === 'past' ? (
            reviews.length === 0 ? (
              <div className="rounded-3xl border border-[#D7E8DA] bg-white px-6 py-10 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1B7A3E]">
                  <Star className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#13301E]">
                  {tr.emptyPastTitle}
                </h3>
                <p className="mt-1 text-sm text-[#4B6855]">{tr.emptyPastDesc}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => {
                  const revLangCfg = getLanguageConfig(rev.languageId || 'en');
                  const revT = getTranslations(rev.languageId || 'en').review;
                  const featureEntries = Object.entries(rev.featureFeedback || {});
                  return (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-[#D7E8DA] bg-white p-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF5EE] pb-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-1 text-xs font-extrabold text-[#B45309]">
                            <Star
                              className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                              aria-hidden="true"
                            />
                            <span>{tr.ratingValue(rev.rating)}</span>
                          </span>
                          <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-bold text-[#145E2F]">
                            {revLangCfg.nativeName}
                          </span>
                          {rev.farmerId && (
                            <span className="rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-2.5 py-0.5 text-xs font-semibold text-[#4B6855]">
                              {tr.farmerIdLabel}: {maskFarmerId(rev.farmerId)}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-[#4B6855]">
                          {formatLocalizedTimestamp(rev.createdAt, languageId)}
                        </span>
                      </div>

                      <div className="mt-3 space-y-2.5 text-sm">
                        {featureEntries.map(([featId, answerText]) => {
                          const featMeta =
                            revT.features.find((f) => f.id === featId) ||
                            tr.features.find((f) => f.id === featId);
                          return (
                            <div
                              key={featId}
                              className="rounded-xl bg-[#F8FCF9] px-3 py-2"
                            >
                              <p className="text-xs font-bold text-[#145E2F]">
                                {featMeta ? featMeta.title : featId}
                              </p>
                              <p className="mt-0.5 whitespace-pre-wrap text-sm text-[#13301E]">
                                {answerText}
                              </p>
                            </div>
                          );
                        })}

                        {rev.improvements && (
                          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2">
                            <p className="text-xs font-bold text-[#92400E]">
                              {tr.improvementsLabel}
                            </p>
                            <p className="mt-0.5 whitespace-pre-wrap text-sm text-[#78350F]">
                              {rev.improvements}
                            </p>
                          </div>
                        )}

                        {rev.suggestions && (
                          <div className="rounded-xl border border-[#CBE2CF] bg-[#EEF7F0] px-3 py-2">
                            <p className="text-xs font-bold text-[#145E2F]">
                              {tr.suggestionsLabel}
                            </p>
                            <p className="mt-0.5 whitespace-pre-wrap text-sm text-[#13301E]">
                              {rev.suggestions}
                            </p>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : submittedRecord ? (
            <div className="rounded-3xl border border-[#BFE0C7] bg-white px-6 py-8 text-center shadow-xs">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5EC] text-[#1B7A3E]">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-extrabold text-[#13301E]">
                {tr.successTitle}
              </h3>
              <p className="mt-1 text-sm text-[#4B6855]">{tr.successDesc}</p>

              <div className="mx-auto mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#FCD34D] bg-[#FFFBEB] px-4 py-1.5 text-sm font-extrabold text-[#B45309]">
                <Star
                  className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]"
                  aria-hidden="true"
                />
                <span>
                  {tr.ratingOutOfFive}: {tr.ratingValue(submittedRecord.rating)}
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="rounded-xl border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-bold text-[#145E2F] transition hover:bg-[#E8F5EC]"
                >
                  {tr.writeAnotherBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('past')}
                  className="rounded-xl border border-[#CBE2CF] bg-[#EEF7F0] px-4 py-2 text-sm font-bold text-[#145E2F] transition hover:bg-[#DCEEE0]"
                >
                  {tr.viewSavedBtn}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-[#1B7A3E] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#145E2F]"
                >
                  {tr.doneBtn}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {micError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]"
                >
                  {micError}
                </div>
              )}

              {/* Section 1: Specific Questions About All Features */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#13301E]">
                    {tr.featureSectionTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#4B6855]">
                    {tr.featureSectionHint}
                  </p>
                </div>

                {tr.features.map((feat, idx) => {
                  const targetKey = `feature:${feat.id}`;
                  const value = featureFeedback[feat.id] || '';
                  const isActiveField =
                    isListening && activeDictationTarget === targetKey;

                  return (
                    <div
                      key={feat.id}
                      className="rounded-2xl border border-[#D7E8DA] bg-white p-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <label
                          htmlFor={`review-feat-${feat.id}`}
                          className="block flex-1"
                        >
                          <span className="inline-block text-xs font-bold uppercase tracking-wide text-[#1B7A3E]">
                            {idx + 1}. {feat.title}
                          </span>
                          <span className="mt-1 block text-sm font-bold text-[#13301E]">
                            {feat.question}
                          </span>
                        </label>
                        {renderDictateButton(targetKey, value)}
                      </div>

                      {isActiveField && interimTranscript && (
                        <p className="mt-2 rounded-lg bg-[#E8F5EC] px-2.5 py-1 text-xs font-medium text-[#145E2F]">
                          {tr.listeningHint} {interimTranscript}
                        </p>
                      )}

                      <textarea
                        id={`review-feat-${feat.id}`}
                        rows={2}
                        value={value}
                        onChange={(e) =>
                          handleFeatureChange(feat.id, e.target.value)
                        }
                        placeholder={feat.placeholder}
                        className="mt-2.5 w-full resize-y rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Section 2 (At Last): Overall Rating Out of 5 */}
              <div className="rounded-2xl border border-[#D7E8DA] bg-white p-4 shadow-xs sm:p-5">
                <h3 className="text-base font-extrabold text-[#13301E]">
                  {tr.ratingSectionTitle}
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-[#2A4A36]">
                  {tr.ratingQuestion}
                </p>

                <div
                  className="mt-3 flex flex-wrap items-center gap-2"
                  role="radiogroup"
                  aria-label={tr.ratingSectionTitle}
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isFilled = starValue <= displayRating;
                    const isChecked = rating === starValue;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        role="radio"
                        aria-checked={isChecked}
                        aria-label={`${starValue} / 5 - ${tr.ratingLabels[starValue]}`}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => {
                          setFormError('');
                          setRating(starValue);
                        }}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-sm font-bold transition active:scale-[0.97] ${
                          isFilled
                            ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
                            : 'border-[#D7E8DA] bg-[#F8FCF9] text-[#4B6855] hover:border-[#F59E0B]'
                        }`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            isFilled
                              ? 'fill-[#F59E0B] text-[#F59E0B]'
                              : 'text-[#8BA393]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{starValue}</span>
                      </button>
                    );
                  })}

                  {displayRating > 0 && (
                    <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-extrabold text-[#145E2F]">
                      <span>{tr.ratingValue(displayRating)}</span>
                      <span>•</span>
                      <span>{tr.ratingLabels[displayRating]}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Section 3 (At Last): Places Need to Improve & Suggestions (Manual Typing Only - NO Options) */}
              <div className="space-y-4 rounded-2xl border border-[#CBE2CF] bg-white p-4 shadow-xs sm:p-5">
                <p className="rounded-xl border border-[#E3EFE5] bg-[#F6FBF7] px-3 py-2 text-xs font-semibold text-[#145E2F]">
                  {tr.manualOnlyNote}
                </p>

                {/* Places that need to improve */}
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <label
                      htmlFor="review-improvements-input"
                      className="block flex-1"
                    >
                      <span className="block text-sm font-extrabold text-[#13301E]">
                        {tr.improvementsTitle}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#4B6855]">
                        {tr.improvementsQuestion}
                      </span>
                    </label>
                    {renderDictateButton('improvements', improvements)}
                  </div>

                  {isListening &&
                    activeDictationTarget === 'improvements' &&
                    interimTranscript && (
                      <p className="mt-2 rounded-lg bg-[#E8F5EC] px-2.5 py-1 text-xs font-medium text-[#145E2F]">
                        {tr.listeningHint} {interimTranscript}
                      </p>
                    )}

                  <textarea
                    id="review-improvements-input"
                    rows={3}
                    value={improvements}
                    onChange={(e) => handleImprovementsChange(e.target.value)}
                    placeholder={tr.improvementsPlaceholder}
                    className="mt-2 w-full resize-y rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Suggestions */}
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <label
                      htmlFor="review-suggestions-input"
                      className="block flex-1"
                    >
                      <span className="block text-sm font-extrabold text-[#13301E]">
                        {tr.suggestionsTitle}
                      </span>
                      <span className="mt-0.5 block text-xs font-medium text-[#4B6855]">
                        {tr.suggestionsQuestion}
                      </span>
                    </label>
                    {renderDictateButton('suggestions', suggestions)}
                  </div>

                  {isListening &&
                    activeDictationTarget === 'suggestions' &&
                    interimTranscript && (
                      <p className="mt-2 rounded-lg bg-[#E8F5EC] px-2.5 py-1 text-xs font-medium text-[#145E2F]">
                        {tr.listeningHint} {interimTranscript}
                      </p>
                    )}

                  <textarea
                    id="review-suggestions-input"
                    rows={3}
                    value={suggestions}
                    onChange={(e) => handleSuggestionsChange(e.target.value)}
                    placeholder={tr.suggestionsPlaceholder}
                    className="mt-2 w-full resize-y rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-sm text-[#13301E] placeholder:text-[#6B8574] focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-semibold text-[#991B1B]"
                >
                  {formError}
                </div>
              )}

              {/* Form Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (isListening) stopListening();
                    onClose();
                  }}
                  className="min-h-[44px] rounded-xl border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-bold text-[#4B6855] transition hover:bg-[#EEF7F0]"
                >
                  {tr.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1B7A3E] px-6 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.98]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{tr.submitBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
