/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AttributeForm } from './components/AttributeForm';
import { QuestionnaireSection } from './components/QuestionnaireSection';
import { ResultSetView } from './components/ResultSetView';
import {
  AnswerMap,
  PARTNER_QUESTIONS,
  RespondentProfile,
  SELF_QUESTIONS,
} from './data/ffpq50';

type SurveyStep =
  | 'self-profile'
  | 'self-quiz'
  | 'partner-profile'
  | 'partner-quiz'
  | 'result';

interface PersistedState {
  step: SurveyStep;
  selfProfile: RespondentProfile;
  partnerProfile: RespondentProfile;
  selfAnswers: AnswerMap;
  partnerAnswers: AnswerMap;
  completedAt: string | null;
}

const STORAGE_KEY = 'ffpq50_pair_survey_v1';

const INITIAL_SELF_PROFILE: RespondentProfile = {
  gender: '',
  age: '',
  label: '',
};

const INITIAL_PARTNER_PROFILE: RespondentProfile = {
  gender: '',
  age: '',
  label: '',
  relationship: '',
};

const STEP_LABELS: { id: SurveyStep; label: string }[] = [
  { id: 'self-profile', label: '1. 自分の属性' },
  { id: 'self-quiz', label: '2. 自分の性格(50問)' },
  { id: 'partner-profile', label: '3. 相手の属性' },
  { id: 'partner-quiz', label: '4. 相手の性格(50問)' },
  { id: 'result', label: '5. 結果セット' },
];

export default function App() {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedState>;
        if (parsed && parsed.step && parsed.selfProfile && parsed.partnerProfile) {
          return {
            step: parsed.step,
            selfProfile: { ...INITIAL_SELF_PROFILE, ...parsed.selfProfile },
            partnerProfile: { ...INITIAL_PARTNER_PROFILE, ...parsed.partnerProfile },
            selfAnswers: parsed.selfAnswers ?? {},
            partnerAnswers: parsed.partnerAnswers ?? {},
            completedAt: parsed.completedAt ?? null,
          };
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return {
      step: 'self-profile',
      selfProfile: INITIAL_SELF_PROFILE,
      partnerProfile: INITIAL_PARTNER_PROFILE,
      selfAnswers: {},
      partnerAnswers: {},
      completedAt: null,
    };
  });

  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    const fresh: PersistedState = {
      step: 'self-profile',
      selfProfile: INITIAL_SELF_PROFILE,
      partnerProfile: INITIAL_PARTNER_PROFILE,
      selfAnswers: {},
      partnerAnswers: {},
      completedAt: null,
    };
    setState(fresh);
    setConfirmReset(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    scrollToTop();
  };

  const handleEvaluateAnotherPartner = () => {
    setState((prev) => ({
      ...prev,
      step: 'partner-profile',
      partnerProfile: INITIAL_PARTNER_PROFILE,
      partnerAnswers: {},
      completedAt: null,
    }));
    setConfirmReset(false);
    scrollToTop();
  };

  const currentStepIndex = STEP_LABELS.findIndex((s) => s.id === state.step);

  const selfCompletedCount = SELF_QUESTIONS.filter((q) => (state.selfAnswers[q.id] ?? 0) > 0).length;
  const partnerCompletedCount = PARTNER_QUESTIONS.filter(
    (q) => (state.partnerAnswers[q.id] ?? 0) > 0
  ).length;

  const isStepReachable = (targetStep: SurveyStep): boolean => {
    const targetIdx = STEP_LABELS.findIndex((s) => s.id === targetStep);
    if (targetIdx <= currentStepIndex) return true;
    if (targetStep === 'self-quiz') {
      return Boolean(state.selfProfile.gender && state.selfProfile.age);
    }
    if (targetStep === 'partner-profile') {
      return selfCompletedCount === SELF_QUESTIONS.length;
    }
    if (targetStep === 'partner-quiz') {
      return (
        selfCompletedCount === SELF_QUESTIONS.length &&
        Boolean(state.partnerProfile.gender && state.partnerProfile.age)
      );
    }
    if (targetStep === 'result') {
      return (
        selfCompletedCount === SELF_QUESTIONS.length &&
        partnerCompletedCount === PARTNER_QUESTIONS.length
      );
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg">
            FFPQ-50 ペア性格特性調査
          </div>

          <nav
            aria-label="診断ステップ"
            className="hidden lg:flex items-center gap-5 text-xs font-medium"
          >
            {STEP_LABELS.map((item, idx) => {
              const active = state.step === item.id;
              const reachable = isStepReachable(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!reachable}
                  onClick={() => {
                    if (reachable) {
                      setState((prev) => ({ ...prev, step: item.id }));
                      scrollToTop();
                    }
                  }}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                    active
                      ? 'border-b-2 border-blue-600 font-semibold text-blue-700'
                      : reachable
                        ? 'text-slate-600 hover:text-slate-900 cursor-pointer'
                        : 'text-slate-300 cursor-not-allowed'
                  }`}
                >
                  {idx < currentStepIndex ? `${item.label}` : item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                入力をリセット
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0"
                >
                  本当にリセット
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  戻る
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {state.completedAt &&
          state.step !== 'result' &&
          selfCompletedCount === SELF_QUESTIONS.length &&
          partnerCompletedCount === PARTNER_QUESTIONS.length &&
          Boolean(state.selfProfile.gender && state.selfProfile.age && state.partnerProfile.gender && state.partnerProfile.age) && (
            <div className="mx-auto mt-4 w-full max-w-[920px] px-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
                <span>回答を修正中です。変更は自動的に結果へ反映されます。</span>
                <button
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, step: 'result' }));
                    scrollToTop();
                  }}
                  className="bg-blue-600 px-3 py-1.5 font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                >
                  結果セットへ戻る
                </button>
              </div>
            </div>
          )}

        {state.step === 'self-profile' && (
          <div>
            {/* Compact Survey Guide */}
            <div className="mx-auto mt-6 w-full max-w-[720px] px-4 sm:px-6">
              <div className="border border-slate-200 bg-white px-5 py-4 sm:px-6">
                <h2 className="text-sm font-bold text-slate-900">
                  お互いの性格に対する認識ギャップ調査について
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  この診断では、<strong>①あなたの基本属性と性格特性（50問）</strong>、続いて
                  <strong>②相手の基本属性と性格特性（50問）</strong>の順に回答します。最後に両方の結果が1つのセットとして表示されますので、スクリーンショットまたは保存画像をお送りください。
                </p>
              </div>
            </div>

            <AttributeForm
              role="self"
              profile={state.selfProfile}
              onChange={(updated) => setState((prev) => ({ ...prev, selfProfile: updated }))}
              onNext={() => {
                setState((prev) => ({ ...prev, step: 'self-quiz' }));
                scrollToTop();
              }}
            />
          </div>
        )}

        {state.step === 'self-quiz' && (
          <QuestionnaireSection
            role="self"
            targetName={state.selfProfile.label}
            questions={SELF_QUESTIONS}
            answers={state.selfAnswers}
            onAnswer={(questionId, value) =>
              setState((prev) => ({
                ...prev,
                selfAnswers: { ...prev.selfAnswers, [questionId]: value },
              }))
            }
            onBack={() => {
              setState((prev) => ({ ...prev, step: 'self-profile' }));
              scrollToTop();
            }}
            onComplete={() => {
              setState((prev) => ({ ...prev, step: 'partner-profile' }));
              scrollToTop();
            }}
          />
        )}

        {state.step === 'partner-profile' && (
          <div>
            {selfCompletedCount === SELF_QUESTIONS.length && (
              <div className="mx-auto mt-6 w-full max-w-[720px] px-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
                  <span>
                    あなたの基本属性（{state.selfProfile.label ? `${state.selfProfile.label} / ` : ''}
                    {state.selfProfile.gender}・{state.selfProfile.age}歳）と性格特性50問の回答は保存されています。
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setState((prev) => ({ ...prev, step: 'self-profile' }));
                      scrollToTop();
                    }}
                    className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 whitespace-nowrap"
                  >
                    自分の回答を修正
                  </button>
                </div>
              </div>
            )}

            <AttributeForm
              role="partner"
              profile={state.partnerProfile}
              onChange={(updated) => setState((prev) => ({ ...prev, partnerProfile: updated }))}
              onBack={() => {
                setState((prev) => ({ ...prev, step: 'self-quiz' }));
                scrollToTop();
              }}
              onNext={() => {
                setState((prev) => ({ ...prev, step: 'partner-quiz' }));
                scrollToTop();
              }}
            />
          </div>
        )}

        {state.step === 'partner-quiz' && (
          <QuestionnaireSection
            role="partner"
            targetName={state.partnerProfile.label}
            questions={PARTNER_QUESTIONS}
            answers={state.partnerAnswers}
            onAnswer={(questionId, value) =>
              setState((prev) => ({
                ...prev,
                partnerAnswers: { ...prev.partnerAnswers, [questionId]: value },
              }))
            }
            onBack={() => {
              setState((prev) => ({ ...prev, step: 'partner-profile' }));
              scrollToTop();
            }}
            onComplete={() => {
              setState((prev) => ({
                ...prev,
                step: 'result',
                completedAt: new Date().toISOString(),
              }));
              scrollToTop();
            }}
          />
        )}

        {state.step === 'result' && (
          <ResultSetView
            selfProfile={state.selfProfile}
            partnerProfile={state.partnerProfile}
            selfAnswers={state.selfAnswers}
            partnerAnswers={state.partnerAnswers}
            completedAt={state.completedAt ?? new Date().toISOString()}
            onEditStep={(step) => {
              setState((prev) => ({ ...prev, step }));
              scrollToTop();
            }}
            onEvaluateAnotherPartner={handleEvaluateAnotherPartner}
            onResetAll={handleReset}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        FFPQ-50（5因子性格検査短縮版）に基づく自己・他者評価セット診断
      </footer>
    </div>
  );
}
