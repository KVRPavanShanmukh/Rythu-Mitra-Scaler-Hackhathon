import { Languages } from 'lucide-react';

export function LanguageIndicator() {
  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#E8F5EC] px-3 py-1.5 text-sm font-semibold text-[#145E2F]"
      aria-label="ఎంచుకున్న భాష: తెలుగు"
      title="Selected Language: Telugu"
    >
      <Languages className="h-4 w-4 shrink-0 text-[#1B7A3E]" aria-hidden="true" />
      <span className="h-2 w-2 rounded-full bg-[#1B7A3E]" aria-hidden="true" />
      <span>తెలుగు</span>
    </div>
  );
}
