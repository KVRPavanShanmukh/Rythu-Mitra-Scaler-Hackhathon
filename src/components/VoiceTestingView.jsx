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
import { createNeuralTtsProvider } from '../services/tts/neuralTtsProvider';
import {
  createNeuralOnlyTestPlayer,
  VOICE_TEST_SAMPLES,
} from '../services/tts/voiceTestSamples';

const PROVIDER_TABS = [
  { id: 'existing', label: 'Existing Microsoft Neural' },
  { id: 'sarvam', label: 'Sarvam Bulbul (v4 Flash / v3 ml)' },
  { id: 'google', label: 'Google Cloud Chirp 3 HD' },
];

/**
 * Separate Voice Comparison & Testing Interface (`#/voice-test`).
 * Allows listening and side-by-side comparison across Existing Microsoft, Sarvam Bulbul,
 * and Google Chirp 3 HD using identical 3-sentence agricultural samples per language.
 * Displays actual server-returned provider, model, voice ID, latency, and fallback status
 * without using browser SpeechSynthesis fallback or fabricating quality claims.
 */
export function VoiceTestingView({ onBack }) {
  const [selectedProvider, setSelectedProvider] = useState('existing');
  const [serverProviders, setServerProviders] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [errorById, setErrorById] = useState({});
  const [verifiedMetaById, setVerifiedMetaById] = useState({});

  const isMountedRef = useRef(true);
  const neuralRef = useRef(null);
  const playerRef = useRef(null);

  if (!neuralRef.current) {
    neuralRef.current = createNeuralTtsProvider();
  }
  if (!playerRef.current) {
    playerRef.current = createNeuralOnlyTestPlayer({
      neuralProvider: neuralRef.current,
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

    neuralRef.current
      ?.fetchProvidersSummary?.()
      .then((summary) => {
        if (isMountedRef.current) {
          setServerProviders(summary);
        }
      })
      .catch(() => {
        // Provider summary endpoint optional if proxy unavailable
      });

    return () => {
      isMountedRef.current = false;
      player.stop();
    };
  }, []);

  const activeServerInfo = serverProviders?.providers?.find(
    (p) => p.id === selectedProvider
  );

  return (
    <div className="min-h-dvh bg-[#F4F9F4] px-4 py-6 text-[#13301E] sm:px-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#92400E]">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voice Comparison Utility • Provider A/B Verification</span>
            </div>
            <h1 className="mt-2 text-xl font-bold text-[#13301E] sm:text-2xl">
              South Indian Neural Voice Comparison (5 Languages)
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[#4B6855] sm:text-sm">
              Compares identical 3-sentence samples (Greeting, Explanation, Empathetic Follow-Up) via{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">/api/tts</code>{' '}
              with no browser SpeechSynthesis fallback. Human listening is required to judge naturalness.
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

        {/* Provider Selection Comparison Bar */}
        <div className="rounded-3xl border border-[#D7E8DA] bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#145E2F] sm:text-base">
              Select Provider to Test
            </h2>
            {serverProviders && (
              <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-bold text-[#145E2F]">
                Server Default: {serverProviders.defaultProvider}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {PROVIDER_TABS.map((tab) => {
              const info = serverProviders?.providers?.find((p) => p.id === tab.id);
              const isSelected = selectedProvider === tab.id;
              const configured = info ? info.configured : tab.id === 'existing';

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playerRef.current?.stop();
                    setSelectedProvider(tab.id);
                  }}
                  className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-left text-xs font-bold transition sm:text-sm ${
                    isSelected
                      ? 'border-[#1B7A3E] bg-[#1B7A3E] text-white'
                      : 'border-[#CBE2CF] bg-[#F7FBF8] text-[#145E2F] hover:bg-[#E8F5EC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      configured
                        ? isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#DCFCE7] text-[#145E2F]'
                        : isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {configured ? 'Configured' : 'Needs Key'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeServerInfo && !activeServerInfo.configured && (
            <p className="mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E]">
              Server credentials for <code className="font-mono">{selectedProvider}</code> are not set in environment variables. Playing a card will report the exact server credential error rather than silently falling back or faking metadata.
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {VOICE_TEST_SAMPLES.map((card, index) => {
            const isLoading = loadingId === card.id;
            const isPlaying = playingId === card.id;
            const cardError = errorById[card.id];
            const verifiedMeta = verifiedMetaById[card.id];
            const serverPreview =
              activeServerInfo?.voicesByLanguage?.[card.languageId];
            const previewSpec =
              serverPreview ||
              card.providers?.[selectedProvider] ||
              card.providers?.existing;

            const statusLabel = isLoading
              ? 'Loading audio...'
              : isPlaying
                ? 'Playing...'
                : cardError
                  ? 'Error'
                  : verifiedMeta
                    ? 'Synthesized'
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
                        Card {index + 1} • {card.locale} • Target: {previewSpec.providerName}
                      </span>
                      <h2 className="text-lg font-bold text-[#13301E]">
                        {card.languageDisplayName}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#145E2F]">
                        {previewSpec.voiceId} ({previewSpec.model})
                      </p>
                      {selectedProvider === 'sarvam' && previewSpec.isCrossLanguagePersona && (
                        <p className="mt-1 inline-block rounded-md bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                          Cross-language persona choice (not native-language optimized); configurable via SARVAM_SPEAKER_*
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          previewSpec.gender === 'Male'
                            ? 'bg-[#DBEAFE] text-[#1E40AF]'
                            : 'bg-[#FCE7F3] text-[#9D174D]'
                        }`}
                      >
                        {previewSpec.gender}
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
                        Actual Provider: <code className="font-mono">{verifiedMeta.provider}</code> • Model:{' '}
                        <code className="font-mono">{verifiedMeta.model}</code> • Voice:{' '}
                        <code className="font-mono">{verifiedMeta.voiceId}</code> • Lang:{' '}
                        {verifiedMeta.locale} • Latency: {verifiedMeta.latencyMs}ms • Fallback:{' '}
                        {verifiedMeta.fallbackActivated ? 'Yes' : 'No'}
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
                    onClick={() =>
                      playerRef.current?.playSample(card, {
                        providerKey: selectedProvider,
                      })
                    }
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
                        <span>Play ({selectedProvider})</span>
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
