import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Hash,
  KeyRound,
  Loader2,
  MapPin,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { STATES_AND_SLANGS } from '../utils/teluguSlang';

export function FarmerSetupScreen({
  farmer,
  step, // 'id' | 'region'
  isBusy,
  error,
  reassignedFromId,
  onRegisterRandom,
  onRegisterCustom,
  onLookupExisting,
  onSelectRegion,
}) {
  const [customId, setCustomId] = useState('');
  const [existingId, setExistingId] = useState('');
  const [selectedStateId, setSelectedStateId] = useState(
    farmer?.stateId || 'ap'
  );

  const activeState =
    STATES_AND_SLANGS.find((s) => s.stateId === selectedStateId) ||
    STATES_AND_SLANGS[0];

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    onRegisterCustom(customId);
  };

  const handleExistingSubmit = (e) => {
    e.preventDefault();
    onLookupExisting(existingId);
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F4F9F4] px-4 py-8 text-[#13301E]">
      <div className="w-full max-w-xl rounded-3xl border border-[#D7E8DA] bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1B7A3E] text-white shadow-sm">
            <Sprout className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-[#13301E]">రైతు మిత్ర</h1>
          <p className="mt-1 text-base font-semibold text-[#1B7A3E]">
            మీ పంటకు మీ స్నేహితుడు
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#CBE2CF] bg-[#E8F5EC] px-3.5 py-1 text-xs font-bold text-[#145E2F]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% ఉచిత సేవ — లాగిన్ లేదా పాస్‌వర్డ్ అవసరం లేదు</span>
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-center text-sm font-semibold text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {step === 'id' ? (
          <div className="mt-6 space-y-5">
            {/* Option 1: New Farmer (Random or Custom 5-6 Digit ID) */}
            <div className="rounded-3xl border-2 border-[#CBE2CF] bg-[#F7FBF8] p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#13301E]">
                <Sparkles className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>కొత్త రైతు ఐడీ పొందండి</span>
              </h2>
              <p className="mt-1 text-sm text-[#4B6855]">
                మీకు ప్రత్యేకమైన 5 లేదా 6 అంకెల ఐడీ ఇస్తాము. దీనితో మీ పాత ప్రశ్నలు, నోట్స్ ఎప్పుడైనా చూడవచ్చు.
              </p>

              <button
                type="button"
                disabled={isBusy}
                onClick={onRegisterRandom}
                className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1B7A3E] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#145E2F] active:scale-[0.99] disabled:opacity-60"
              >
                {isBusy ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Hash className="h-5 w-5" aria-hidden="true" />
                )}
                <span>కొత్త ఐడీ తయారు చేయండి (Random ID)</span>
              </button>

              <form onSubmit={handleCustomSubmit} className="mt-4 border-t border-[#DFEDE2] pt-4">
                <label
                  htmlFor="custom-farmer-id"
                  className="block text-xs font-bold text-[#4B6855]"
                >
                  లేదా మీకు నచ్చిన 5–6 అంకెల ఐడీ ఇవ్వండి:
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="custom-farmer-id"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={customId}
                    onChange={(e) =>
                      setCustomId(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="ఉదా: 48291"
                    className="min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-white px-3.5 py-2.5 text-base font-bold tracking-widest text-[#13301E] placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isBusy || customId.length < 5}
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#1B7A3E] bg-white px-4 py-2 text-sm font-bold text-[#145E2F] transition hover:bg-[#E8F5EC] disabled:opacity-45"
                  >
                    <span>సృష్టించు</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>

            {/* Option 2: Returning Farmer with Existing 5-6 Digit ID */}
            <form
              onSubmit={handleExistingSubmit}
              className="rounded-3xl border border-[#D7E8DA] bg-white p-5"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-[#13301E]">
                <KeyRound className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>ఇప్పటికే మీ దగ్గర రైతు ఐడీ ఉందా?</span>
              </h2>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={existingId}
                  onChange={(e) =>
                    setExistingId(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="మీ 5 లేదా 6 అంకెల ఐడీ నమోదు చేయండి"
                  aria-label="ఇప్పటికే ఉన్న రైతు ఐడీ"
                  className="min-w-0 flex-1 rounded-xl border border-[#CBE2CF] bg-[#F8FCF9] px-3.5 py-2.5 text-base font-bold tracking-widest text-[#13301E] placeholder:font-normal placeholder:tracking-normal focus:border-[#1B7A3E] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isBusy || existingId.length < 5}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-[#145E2F] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0F4824] disabled:opacity-45"
                >
                  <span>తెరవండి</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {reassignedFromId && farmer?.id && (
              <div
                role="status"
                className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-center text-sm font-semibold text-[#92400E]"
              >
                మీరు ఇచ్చిన ఐడీ ({reassignedFromId}) ఇప్పటికే వేరే రైతుకు ఉంది. అందుకే మీకు ప్రత్యేకమైన కొత్త ఐడీ <strong>{farmer.id}</strong> ఇవ్వబడింది.
              </div>
            )}

            {farmer?.id && (
              <div className="rounded-2xl border border-[#BFE0C7] bg-[#E8F5EC] px-4 py-3 text-center">
                <span className="text-xs font-bold text-[#145E2F]">
                  మీ రైతు ఐడీ (గుర్తుంచుకోండి):
                </span>
                <p className="mt-0.5 text-2xl font-extrabold tracking-widest text-[#13301E]">
                  {farmer.id}
                </p>
              </div>
            )}

            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#13301E]">
                <MapPin className="h-5 w-5 text-[#1B7A3E]" aria-hidden="true" />
                <span>మీరు ఏ రాష్ట్రం నుండి వచ్చారు?</span>
              </h2>
              <p className="mt-1 text-sm text-[#4B6855]">
                మీ ప్రాంతం మరియు యాసను ఎంచుకుంటే, రైతు మిత్ర మీకు అర్థమయ్యే తెలుగు యాసలో రాసి చూపిస్తుంది.
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {STATES_AND_SLANGS.map((st) => {
                  const active = st.stateId === selectedStateId;
                  return (
                    <button
                      key={st.stateId}
                      type="button"
                      onClick={() => setSelectedStateId(st.stateId)}
                      className={`rounded-2xl border px-3.5 py-3 text-left text-sm font-bold transition ${
                        active
                          ? 'border-[#1B7A3E] bg-[#1B7A3E] text-white shadow-xs'
                          : 'border-[#D7E8DA] bg-[#F7FBF8] text-[#145E2F] hover:bg-[#E8F5EC]'
                      }`}
                    >
                      {st.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-[#13301E]">
                మీ జిల్లా / తెలుగు యాసను ఎంచుకోండి:
              </h3>
              <div className="mt-3 flex flex-col gap-3">
                {activeState.slangs.map((slang) => {
                  const isCurrent = farmer?.slangId === slang.slangId;
                  return (
                    <button
                      key={slang.slangId}
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        onSelectRegion({
                          stateId: activeState.stateId,
                          stateLabel: activeState.shortLabel,
                          slangId: slang.slangId,
                          slangLabel: slang.slangLabel,
                        })
                      }
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                        isCurrent
                          ? 'border-[#1B7A3E] bg-[#E8F5EC]'
                          : 'border-[#D7E8DA] bg-white hover:border-[#1B7A3E] hover:bg-[#F6FBF7]'
                      }`}
                    >
                      <div>
                        <span className="block text-base font-bold text-[#13301E]">
                          {slang.slangLabel}
                        </span>
                        <span className="mt-0.5 block text-xs font-medium text-[#4B6855]">
                          {slang.districts}
                        </span>
                        <span className="mt-1.5 inline-block rounded-lg bg-[#F0F7F2] px-2.5 py-1 text-xs font-semibold text-[#1B7A3E]">
                          “{slang.samplePhrase}”
                        </span>
                      </div>
                      <ArrowRight
                        className="h-5 w-5 shrink-0 text-[#1B7A3E]"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
