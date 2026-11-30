import { useState } from 'react';
import { AlertTriangle, Hash, LogOut, MapPin, RotateCcw } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';
import { LanguageIndicator } from './LanguageIndicator';
import { LanguageSelector } from './LanguageSelector';
import { RythuMitraLogo } from './RythuMitraLogo';

export function Header({
  languageId = 'en',
  farmerId,
  regionLabel,
  languageSwitchGuard = null,
  onDismissLanguageGuard,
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
          <RythuMitraLogo className="h-11 w-11 shrink-0 rounded-2xl shadow-sm" />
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
          <div className="mx-auto max-w-4xl space-y-3">
            <LanguageSelector
              languageId={languageId}
              onSelectLanguage={(langId) => {
                const switched = onSelectLanguage(langId);
                if (switched !== false) {
                  setShowLangDrawer(false);
                }
              }}
              onRequestLocationSuggestion={onRequestLocationSuggestion}
              isLocating={isLocating}
              locationSuggestion={locationSuggestion}
              locationPermission={locationPermission}
              onAcceptSuggestedLanguage={(langId, suggestedRegionId) => {
                const switched = onAcceptSuggestedLanguage?.(langId, suggestedRegionId);
                if (switched !== false) {
                  setShowLangDrawer(false);
                }
              }}
              onDismissSuggestion={onDismissSuggestion}
              compact
            />

            {languageSwitchGuard && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-3.5 text-[#92400E] shadow-xs"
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
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDismissLanguageGuard?.();
                          setShowLangDrawer(false);
                        }}
                        className="rounded-xl bg-[#1B7A3E] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#145E2F]"
                      >
                        {t.header.languageLockContinueBtn(languageSwitchGuard.langNativeName)}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDismissLanguageGuard?.();
                          setShowLangDrawer(false);
                          onSwitchFarmer?.();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B] bg-white px-3.5 py-1.5 text-xs font-bold text-[#92400E] transition hover:bg-[#FEF3C7]"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.header.languageLockLogoutBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
