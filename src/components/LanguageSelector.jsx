import { Check, Compass, Globe, Loader2, X } from 'lucide-react';
import { getLanguageConfig, SUPPORTED_LANGUAGES } from '../services/i18n/languageConfig';
import { getTranslations } from '../services/i18n/translations';

/**
 * Clean Native-Name Language Selector + Optional Location Suggestion Panel.
 * Never auto-switches language; always asks confirmation after location inference.
 */
export function LanguageSelector({
  languageId,
  onSelectLanguage,
  onRequestLocationSuggestion,
  isLocating = false,
  locationSuggestion = null,
  locationPermission = 'unset',
  onAcceptSuggestedLanguage,
  onDismissSuggestion,
  showPrivacyNote = true,
  compact = false,
}) {
  const t = getTranslations(languageId);
  const suggestedCfg = locationSuggestion?.suggestedLanguage
    ? getLanguageConfig(locationSuggestion.suggestedLanguage)
    : null;

  return (
    <div className="space-y-3">
      <div
        className={`flex flex-wrap gap-2 ${
          compact ? 'justify-start' : 'justify-center'
        }`}
        role="group"
        aria-label={t.header.languageSelectorLabel}
      >
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = lang.id === languageId;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelectLanguage(lang.id)}
              aria-pressed={isSelected}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-sm font-bold transition active:scale-[0.98] ${
                isSelected
                  ? 'border-[#1B7A3E] bg-[#1B7A3E] text-white shadow-xs'
                  : 'border-[#CBE2CF] bg-white text-[#145E2F] hover:bg-[#E8F5EC]'
              }`}
            >
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              <span>{lang.nativeName}</span>
              {lang.id !== 'en' && (
                <span
                  className={`text-[11px] font-medium ${
                    isSelected ? 'text-white/85' : 'text-[#4B6855]'
                  }`}
                >
                  ({lang.englishName})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {onRequestLocationSuggestion && (
        <div className={compact ? 'text-left' : 'text-center'}>
          <button
            type="button"
            disabled={isLocating}
            onClick={onRequestLocationSuggestion}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#F7FBF8] px-3.5 py-1.5 text-xs font-semibold text-[#145E2F] transition hover:bg-[#E8F5EC] disabled:opacity-60"
          >
            {isLocating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B7A3E]" aria-hidden="true" />
            ) : (
              <Compass className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
            )}
            <span>
              {isLocating ? t.header.locatingBtn : t.header.useLocationBtn}
            </span>
          </button>

          {showPrivacyNote && (
            <p className="mt-1.5 text-[11px] text-[#4B6855]">
              {t.locationPrompt.privacyNote}
            </p>
          )}
        </div>
      )}

      {/* Confirmation Banner when location suggests a state language */}
      {locationSuggestion?.status === 'suggested' && suggestedCfg && (
        <div
          role="region"
          aria-label={t.header.languageSelectorLabel}
          className="rounded-2xl border-2 border-[#BFE0C7] bg-[#EBF6EE] p-4 text-left shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[#1B7A3E]" aria-hidden="true" />
              <p className="text-sm font-bold text-[#13301E]">
                {t.locationPrompt.askUseStateLanguage(
                  locationSuggestion.stateName,
                  suggestedCfg.nativeName
                )}
              </p>
            </div>
            {onDismissSuggestion && (
              <button
                type="button"
                onClick={onDismissSuggestion}
                aria-label="Close suggestion"
                className="rounded-lg p-1 text-[#4B6855] hover:bg-white/70"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onAcceptSuggestedLanguage?.(
                  suggestedCfg.id,
                  locationSuggestion.suggestedRegionId
                )
              }
              className="min-h-[38px] rounded-xl bg-[#1B7A3E] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#145E2F]"
            >
              {t.locationPrompt.yesUseLanguage(suggestedCfg.nativeName)}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectLanguage('en');
                onDismissSuggestion?.();
              }}
              className="min-h-[38px] rounded-xl border border-[#CBE2CF] bg-white px-3.5 py-1.5 text-xs font-bold text-[#145E2F] transition hover:bg-[#F7FBF8]"
            >
              {t.locationPrompt.noContinueEnglish}
            </button>

            <button
              type="button"
              onClick={onDismissSuggestion}
              className="min-h-[38px] rounded-xl border border-transparent px-3 py-1.5 text-xs font-semibold text-[#4B6855] hover:bg-white/70"
            >
              {t.locationPrompt.chooseAnother}
            </button>
          </div>
        </div>
      )}

      {/* Ambiguous / Border / Multilingual hub notice */}
      {locationSuggestion?.status === 'ambiguous' && (
        <div
          role="status"
          className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-left text-xs font-semibold text-[#92400E]"
        >
          {t.locationPrompt.ambiguousTitle(locationSuggestion.stateName)}
        </div>
      )}

      {/* Permission declined or unavailable notice */}
      {(locationPermission === 'denied' || locationSuggestion?.status === 'denied') && (
        <div
          role="status"
          className="rounded-2xl border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2.5 text-left text-xs font-medium text-[#4B6855]"
        >
          {t.locationPrompt.permissionDeniedNotice}
        </div>
      )}

      {(locationPermission === 'unavailable' ||
        locationSuggestion?.status === 'unavailable') && (
        <div
          role="status"
          className="rounded-2xl border border-[#D7E8DA] bg-[#F7FBF8] px-4 py-2.5 text-left text-xs font-medium text-[#4B6855]"
        >
          {t.locationPrompt.unavailableNotice}
        </div>
      )}
    </div>
  );
}
