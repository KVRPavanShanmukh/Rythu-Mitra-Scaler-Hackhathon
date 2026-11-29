import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Loader2,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import {
  createNeuralOnlyTestPlayer,
  VOICE_TEST_SAMPLES,
} from '../services/tts/voiceTestSamples';

/**
 * Temporary Development-Only Voice Comparison Screen.
 * Plays all five configured neural voices via `/api/tts` without browser fallback,
 * and shows the actual returned server voice/provider/locale metadata on each card.
 */
export function VoiceTestingView({ onBack }) {
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [errorById, setErrorById] = useState({});
  const [verifiedMetaById, setVerifiedMetaById] = useState({});

  const isMountedRef = useRef(true);
  const playerRef = useRef(null);

  if (!playerRef.current) {
    playerRef.current = createNeuralOnlyTestPlayer({
      onStateChange: (patch) => {
        if (!isMountedRef.current) return;
        if ('playingId' in patch) setPlayingId(patch.playingId);
        if ('loadingId' in patch) setLoadingId(patch.loadingId);
        if (patch.errorById) {
          setErrorById((prev) => ({ ...prev, ...patch.errorById }));
        }
        if (patch.verifiedMetaById) {
          setVerifiedMetaById((prev) => ({ ...prev, ...patch.verifiedMetaById }));
        }
      },
    });
  }

  useEffect(() => {
    isMountedRef.current = true;
    const player = playerRef.current;
    return () => {
      isMountedRef.current = false;
      player.stop();
    };
  }, []);

  return (
    <div className="min-h-dvh bg-[#F4F9F4] px-4 py-6 text-[#13301E] sm:px-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#92400E]">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Temporary Dev Utility • Neural TTS Voice Verification</span>
            </div>
            <h1 className="mt-2 text-xl font-bold text-[#13301E] sm:text-2xl">
              South Indian Neural Voice Comparison (5 Voices)
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[#4B6855] sm:text-sm">
              Plays cohesive multi-sentence samples using one locked voice per card via{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">/api/tts</code>{' '}
              (no browser fallback, no mid-response voice switching).
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playerRef.current?.stop();
              onBack?.();
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-white px-4 py-2 text-sm font-bold text-[#145E2F] shadow-xs transition hover:bg-[#E8F5EC]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Rythu Mitra</span>
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {VOICE_TEST_SAMPLES.map((card, index) => {
            const isLoading = loadingId === card.id;
            const isPlaying = playingId === card.id;
            const cardError = errorById[card.id];
            const verifiedMeta = verifiedMetaById[card.id];

            const statusLabel = isLoading
              ? 'Loading audio...'
              : isPlaying
                ? 'Playing...'
                : cardError
                  ? 'Error'
                  : verifiedMeta
                    ? 'Verified & Played'
                    : 'Ready';

            return (
              <article
                key={card.id}
                className={`flex flex-col justify-between rounded-3xl bg-white p-5 shadow-xs transition ${
                  isPlaying
                    ? 'border-2 border-[#1B7A3E]'
                    : 'border border-[#D7E8DA]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EDF5EE] pb-3">
                    <div>
                      <span className="text-xs font-bold text-[#4B6855]">
                        Card {index + 1} • {card.locale} • Provider: {card.providerName}
                      </span>
                      <h2 className="text-lg font-bold text-[#13301E]">
                        {card.languageDisplayName} — {card.speakerName}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#145E2F]">
                        {card.voiceId}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          card.gender === 'Male'
                            ? 'bg-[#DBEAFE] text-[#1E40AF]'
                            : 'bg-[#FCE7F3] text-[#9D174D]'
                        }`}
                      >
                        {card.gender}
                      </span>
                      <span className="rounded-full border border-[#D7E8DA] bg-[#F7FBF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B6855]">
                        {statusLabel}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 rounded-2xl border border-[#EDF5EE] bg-[#F8FCF9] p-3.5 text-sm leading-relaxed text-[#13301E]">
                    {card.sampleText}
                  </p>

                  {verifiedMeta && (
                    <div className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-[#CBE2CF] bg-[#E8F5EC] px-3 py-2 text-[11px] font-semibold text-[#145E2F]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        Server returned: <code className="font-mono">{verifiedMeta.voiceId}</code> ({verifiedMeta.gender}, {verifiedMeta.locale}, {verifiedMeta.provider}, {verifiedMeta.segmentCount} request)
                      </span>
                    </div>
                  )}

                  {cardError && (
                    <div
                      role="alert"
                      className="mt-3 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{cardError}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => playerRef.current?.playSample(card)}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold shadow-xs transition active:scale-[0.98] ${
                      isPlaying
                        ? 'bg-[#145E2F] text-white'
                        : 'bg-[#1B7A3E] text-white hover:bg-[#145E2F]'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Loading Audio...</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <Volume2 className="h-4 w-4 animate-pulse" aria-hidden="true" />
                        <span>Playing... (Replay)</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!isLoading && !isPlaying}
                    onClick={() => playerRef.current?.stop()}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-sm font-bold text-[#991B1B] transition hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
