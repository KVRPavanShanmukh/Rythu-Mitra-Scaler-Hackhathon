import { Hash, LogOut, MapPin, RotateCcw, Sprout } from 'lucide-react';
import { LanguageIndicator } from './LanguageIndicator';

export function Header({
  farmerId,
  slangLabel,
  onChangeRegion,
  onSwitchFarmer,
  onNewConversation,
  showReset,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#D7E8DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B7A3E] text-white shadow-sm">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold text-[#13301E] sm:text-xl">
              రైతు మిత్ర
            </span>
            <span className="block text-xs font-medium text-[#1B7A3E]">
              మీ పంటకు మీ స్నేహితుడు
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageIndicator />

          {farmerId && (
            <button
              type="button"
              onClick={onSwitchFarmer}
              title="రైతు ఐడీ మార్చండి"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#CBE2CF] bg-[#F7FBF8] px-3 py-1 text-xs font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] sm:text-sm"
            >
              <Hash className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
              <span>{farmerId}</span>
              <LogOut className="ml-0.5 h-3.5 w-3.5 text-[#4B6855]" aria-hidden="true" />
            </button>
          )}

          {slangLabel && (
            <button
              type="button"
              onClick={onChangeRegion}
              title="ప్రాంతం / యాస మార్చండి"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#CBE2CF] bg-white px-3 py-1 text-xs font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] sm:text-sm"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1B7A3E]" aria-hidden="true" />
              <span>{slangLabel}</span>
            </button>
          )}

          {showReset && (
            <button
              type="button"
              onClick={onNewConversation}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-3.5 py-1 text-xs font-semibold text-[#145E2F] shadow-xs transition hover:bg-[#E8F5EC] active:scale-[0.98] sm:text-sm"
              aria-label="కొత్త సంభాషణ ప్రారంభించండి"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">కొత్త సంభాషణ</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
