import { RotateCcw, Sprout } from 'lucide-react';
import { LanguageIndicator } from './LanguageIndicator';

export function Header({ onNewConversation, hasMessages }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#D7E8DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B7A3E] text-white shadow-sm">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold text-[#13301E] sm:text-xl">
              రైతు మిత్ర
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageIndicator />

          <button
            type="button"
            onClick={onNewConversation}
            disabled={!hasMessages}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#145E2F] shadow-xs transition hover:bg-[#E8F5EC] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="కొత్త సంభాషణ ప్రారంభించండి"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">కొత్త సంభాషణ</span>
          </button>
        </div>
      </div>
    </header>
  );
}
