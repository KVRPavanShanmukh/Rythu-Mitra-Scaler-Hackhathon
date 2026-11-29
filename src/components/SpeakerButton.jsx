import { Volume2, VolumeX } from 'lucide-react';

export function SpeakerButton({ isSpeaking, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isSpeaking}
      aria-label={isSpeaking ? 'మాటను ఆపండి' : 'సమాధానం వినండి'}
      className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B7A3E] ${
        isSpeaking
          ? 'bg-[#1B7A3E] text-white shadow-xs hover:bg-[#145E2F]'
          : 'border border-[#CBE2CF] bg-[#F2F9F4] text-[#145E2F] hover:bg-[#E2F2E7]'
      }`}
    >
      {isSpeaking ? (
        <>
          <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>ఆపండి</span>
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>వినండి</span>
        </>
      )}
    </button>
  );
}
