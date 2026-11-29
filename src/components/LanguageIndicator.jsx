import { ChevronDown, Languages } from 'lucide-react';
import { getLanguageConfig } from '../services/i18n/languageConfig';
import { getTranslations } from '../services/i18n/translations';

export function LanguageIndicator({
  languageId = 'en',
  onClick,
  isOpen = false,
}) {
  const cfg = getLanguageConfig(languageId);
  const t = getTranslations(languageId);

  const Tag = onClick ? 'button' : 'div';
  const props = onClick
    ? {
        type: 'button',
        onClick,
        'aria-expanded': isOpen,
      }
    : {};

  return (
    <Tag
      {...props}
      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#E8F5EC] px-3 py-1.5 text-xs font-bold text-[#145E2F] transition hover:bg-[#DDF0E3] sm:text-sm"
      aria-label={`${t.header.languageSelectorLabel}: ${cfg.nativeName} (${cfg.locale})`}
      title={`${t.header.languageSelectorLabel}: ${cfg.nativeName} (${cfg.locale})`}
    >
      <Languages className="h-4 w-4 shrink-0 text-[#1B7A3E]" aria-hidden="true" />
      <span>{cfg.nativeName}</span>
      {onClick && (
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#4B6855] transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      )}
    </Tag>
  );
}
