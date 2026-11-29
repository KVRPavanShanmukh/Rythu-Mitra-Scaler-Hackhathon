import { History, Mic, NotebookPen } from 'lucide-react';
import { getTranslations } from '../services/i18n/translations';

export function ModeNavigation({
  languageId = 'en',
  activeTab,
  onSelectTab,
  historyCount,
  notesCount,
}) {
  const t = getTranslations(languageId);

  const navItems = [
    { id: 'speak', label: t.tabs.speak, icon: Mic },
    { id: 'history', label: t.tabs.history, icon: History },
    { id: 'notes', label: t.tabs.notes, icon: NotebookPen },
  ];

  const getCount = (id) => {
    if (id === 'history') return historyCount;
    if (id === 'notes') return notesCount;
    return 0;
  };

  return (
    <nav aria-label={t.navAria} className="border-b border-[#D7E8DA] bg-[#EEF7F0]">
      <div className="mx-auto grid max-w-4xl grid-cols-3 gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const count = getCount(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-2 py-2.5 text-sm font-bold transition sm:px-4 sm:text-base ${
                isActive
                  ? 'bg-[#1B7A3E] text-white shadow-sm'
                  : 'border border-[#D7E8DA] bg-white text-[#145E2F] hover:bg-[#E4F3E8]'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
              {count > 0 && (
                <span
                  className={`inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    isActive
                      ? 'bg-white text-[#1B7A3E]'
                      : 'bg-[#E8F5EC] text-[#145E2F]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
