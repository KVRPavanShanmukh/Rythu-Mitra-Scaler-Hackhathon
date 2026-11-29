import { useState } from 'react';
import { Hash, LogOut, MapPin, RotateCcw, Sprout } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';
import { LanguageIndicator } from './LanguageIndicator';
import { LanguageSelector } from './LanguageSelector';

export function Header({
  languageId = 'en',
  farmerId,
  regionLabel,
  onSelectLanguage,
  onRequestLocationSuggestion,
  isLocating = false,
  locationSuggestion = null,
  locationPermission = 'unset',
  onAcceptSuggestedLanguage,
  onDismissSuggestion,
  onChangeRegion,
  onSwitchFarmer,
  onNewConversation,
  showReset,
}) {
  const [showLangDrawer, setShowLangDrawer] = useState(false);
  const t = getTranslations(languageId);

  return (
    <header className="sticky top-0 z-20 border-b border-[#D7E8DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B7A3E] text-white shadow-sm">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold text-[#13301E] sm:text-xl">
              {t.appName}
            </span>
            <span className="block text-xs font-medium text-[#1B7A3E]">
              {t.appTagline}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageIndicator
            languageId={languageId}
            isOpen={showLangDrawer}
            onClick={() => setShowLangDrawer((prev) => !prev)}
          />

          {farmerId && (
            <button
              type="button"
              onClick={onSwitchFarmer}
              title={t.header.switchFarmerTitle}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#CBE2CF] bg-[#F7FBF8] px-3 py-1 text-xs font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] sm:text-sm"
            >
              <Hash className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
              <span>{farmerId}</span>
              <LogOut className="ml-0.5 h-3.5 w-3.5 text-[#4B6855]" aria-hidden="true" />
            </button>
          )}

          {regionLabel && (
            <button
              type="button"
              onClick={onChangeRegion}
              title={t.header.changeRegionTitle}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#CBE2CF] bg-white px-3 py-1 text-xs font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] sm:text-sm"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
              <span>{regionLabel}</span>
            </button>
          )}

          {showReset && (
            <button
              type="button"
              onClick={onNewConversation}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-3.5 py-1 text-xs font-semibold text-[#145E2F] shadow-xs transition hover:bg-[#E8F5EC] active:scale-[0.98] sm:text-sm"
              aria-label={t.header.newConversationAria}
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.header.newConversation}</span>
            </button>
          )}
        </div>
      </div>

      {showLangDrawer && (
        <div className="border-t border-[#EDF5EE] bg-[#F8FCF9] px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <LanguageSelector
              languageId={languageId}
              onSelectLanguage={(langId) => {
                onSelectLanguage(langId);
                setShowLangDrawer(false);
              }}
              onRequestLocationSuggestion={onRequestLocationSuggestion}
              isLocating={isLocating}
              locationSuggestion={locationSuggestion}
              locationPermission={locationPermission}
              onAcceptSuggestedLanguage={(langId, suggestedRegionId) => {
                onAcceptSuggestedLanguage?.(langId, suggestedRegionId);
                setShowLangDrawer(false);
              }}
              onDismissSuggestion={onDismissSuggestion}
              compact
            />
          </div>
        </div>
      )}
    </header>
  );
}
