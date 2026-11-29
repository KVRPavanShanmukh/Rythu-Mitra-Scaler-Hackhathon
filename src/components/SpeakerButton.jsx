import { Loader2, Volume2, VolumeX } from 'lucide-react';

export function SpeakerButton({
  isSpeaking,
  isLoading = false,
  onToggle,
  prominent = false,
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isSpeaking}
      aria-label={isSpeaking ? 'మాటను ఆపండి' : 'తెలుగులో వినండి'}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B7A3E] ${
        prominent ? 'min-h-[48px] px-5 py-2.5 text-base' : 'min-h-[42px] px-4 py-2 text-sm'
      } ${
        isSpeaking
          ? 'bg-[#DC2626] text-white shadow-sm hover:bg-[#B91C1C]'
          : isLoading
            ? 'border border-[#CBE2CF] bg-[#E8F5EC] text-[#145E2F]'
            : 'bg-[#1B7A3E] text-white shadow-sm hover:bg-[#145E2F]'
      }`}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
          <span>సిద్ధమవుతోంది...</span>
        </>
      ) : isSpeaking ? (
        <>
          <VolumeX className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>ఆపండి</span>
        </>
      ) : (
        <>
          <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>వినండి</span>
        </>
      )}
    </button>
  );
}
