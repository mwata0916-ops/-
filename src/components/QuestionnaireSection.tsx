import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { AnswerMap, LIKERT_SCALE, QuestionItem, TargetRole } from '../data/ffpq50';

interface QuestionnaireSectionProps {
  role: TargetRole;
  targetName?: string;
  questions: QuestionItem[];
  answers: AnswerMap;
  onAnswer: (questionId: string, value: number) => void;
  onComplete: () => void;
  onBack: () => void;
}

const ITEMS_PER_PAGE = 10;

export const QuestionnaireSection: React.FC<QuestionnaireSectionProps> = ({
  role,
  targetName,
  questions,
  answers,
  onAnswer,
  onComplete,
  onBack,
}) => {
  const totalPages = Math.ceil(questions.length / ITEMS_PER_PAGE);
  const [page, setPage] = useState(0);
  const [showMissingAlert, setShowMissingAlert] = useState(false);

  // Reset to page 0 when switching between self and partner
  useEffect(() => {
    setPage(0);
    setShowMissingAlert(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [role]);

  const startIndex = page * ITEMS_PER_PAGE;
  const pageQuestions = questions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const totalAnswered = questions.filter((q) => (answers[q.id] ?? 0) > 0).length;
  const pageUnanswered = pageQuestions.filter((q) => !(answers[q.id] > 0));

  const isSelf = role === 'self';
  const subjectLabel = isSelf
    ? targetName
      ? `あなた（${targetName}）`
      : 'あなた自身'
    : targetName
      ? `相手（${targetName}）`
      : '相手の方';

  const handleNextPage = () => {
    if (pageUnanswered.length > 0) {
      setShowMissingAlert(true);
      const firstId = pageUnanswered[0].id;
      const el = document.getElementById(`question-${firstId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setShowMissingAlert(false);
    if (page < totalPages - 1) {
      setPage((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Double check all 50 questions before finishing
      const firstGlobalMissingIdx = questions.findIndex((q) => !(answers[q.id] > 0));
      if (firstGlobalMissingIdx !== -1) {
        const targetPage = Math.floor(firstGlobalMissingIdx / ITEMS_PER_PAGE);
        setPage(targetPage);
        setShowMissingAlert(true);
        return;
      }
      onComplete();
    }
  };

  const handlePrevPage = () => {
    setShowMissingAlert(false);
    if (page > 0) {
      setPage((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const progressPct = Math.round((totalAnswered / questions.length) * 100);

  return (
    <section className="mx-auto w-full max-w-[920px] px-4 py-5 sm:px-6 sm:py-8">
      {/* Compact Progress Strip (well within mobile sticky height cap) */}
      <div className="sticky top-0 z-20 mb-5 border border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 sm:text-sm">
            <span>{isSelf ? 'Step 2. 自分の性格特性' : 'Step 4. 相手の性格特性'}</span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span className="text-slate-600 font-normal">
              ページ {page + 1} / {totalPages}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
              {totalAnswered} / {questions.length} 問 ({progressPct}%)
            </span>
          </div>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden bg-slate-100">
          <div
            className={`h-full transition-transform duration-200 origin-left ${
              isSelf ? 'bg-blue-600' : 'bg-amber-600'
            }`}
            style={{ transform: `scaleX(${totalAnswered / questions.length})` }}
          />
        </div>
      </div>

      {/* Main Questionnaire Card */}
      <div className="border border-slate-200 bg-white">
        {/* Instruction Header */}
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-base font-bold text-slate-900 sm:text-lg">
              {subjectLabel}の性格特性についての質問（Q{String(startIndex + 1).padStart(2, '0')}〜Q
              {String(startIndex + pageQuestions.length).padStart(2, '0')}）
            </h1>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const slice = questions.slice(idx * ITEMS_PER_PAGE, (idx + 1) * ITEMS_PER_PAGE);
                const done = slice.every((q) => (answers[q.id] ?? 0) > 0);
                const active = idx === page;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPage(idx);
                      setShowMissingAlert(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex h-7 w-7 items-center justify-center border font-mono text-xs tabular-nums transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 font-semibold text-white'
                        : done
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                    title={`ページ ${idx + 1}`}
                  >
                    {done && !active ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {isSelf
              ? '次の各項目について、普段のあなたご自身にどの程度あてはまるかを5段階でお選びください。'
              : '次の各語句や特徴が、普段の相手の方にどの程度あてはまるかを5段階でお選びください。（※自分の診断とは質問項目が異なります）'}
          </p>

          {/* Scale Legend */}
          <div className="mt-3 grid grid-cols-5 gap-1 border-t border-slate-200 pt-3 text-center text-[11px] text-slate-600 sm:text-xs">
            {LIKERT_SCALE.map((opt) => (
              <div key={opt.value} className="px-0.5">
                <span className="font-mono font-semibold text-slate-800">{opt.value}</span>
                <span className="block leading-tight text-slate-500">{opt.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Question Rows */}
        <div className="divide-y divide-slate-200">
          {pageQuestions.map((q, idx) => {
            const globalNum = startIndex + idx + 1;
            const currentVal = answers[q.id] ?? 0;
            const isMissing = showMissingAlert && currentVal === 0;

            return (
              <div
                key={q.id}
                id={`question-${q.id}`}
                className={`px-5 py-4 transition-colors sm:px-7 sm:py-5 ${
                  isMissing ? 'bg-rose-50/70' : currentVal > 0 ? 'bg-white' : 'bg-white'
                }`}
              >
                <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                  {/* Question text */}
                  <div className="flex items-start gap-3 lg:max-w-[430px]">
                    <span
                      className={`mt-0.5 inline-block w-9 shrink-0 font-mono text-xs font-semibold tabular-nums ${
                        isMissing ? 'text-rose-600' : 'text-slate-400'
                      }`}
                    >
                      Q{String(globalNum).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="text-[15px] font-medium leading-snug text-slate-900 sm:text-base">
                        {q.text}
                      </p>
                      {isMissing && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          この項目を選択してください
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 5-point Likert Buttons */}
                  <div
                    className="grid grid-cols-5 gap-1.5 sm:gap-2 lg:w-[410px] lg:shrink-0"
                    role="radiogroup"
                    aria-label={`Q${globalNum}: ${q.text}`}
                  >
                    {LIKERT_SCALE.map((opt) => {
                      const selected = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            onAnswer(q.id, opt.value);
                            if (showMissingAlert && pageUnanswered.length <= 1) {
                              setShowMissingAlert(false);
                            }
                          }}
                          className={`flex min-h-[44px] flex-col items-center justify-center border px-1 py-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                            selected
                              ? isSelf
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-amber-600 bg-amber-600 text-white'
                              : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <span className="font-mono text-sm font-semibold tabular-nums">
                            {opt.value}
                          </span>
                          <span
                            className={`mt-0.5 hidden text-[10px] leading-none sm:block ${
                              selected ? 'text-white/90' : 'text-slate-500'
                            }`}
                          >
                            {opt.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Navigation Bar */}
        <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-7">
          {showMissingAlert && pageUnanswered.length > 0 && (
            <div className="mb-3 flex items-center gap-2 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 sm:text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                このページに未回答の項目が {pageUnanswered.length} 問あります。すべて選択してから次へ進んでください。
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevPage}
              className="inline-flex min-h-[44px] items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              {page === 0 ? '基本属性へ戻る' : '前の10問'}
            </button>

            <button
              type="button"
              onClick={handleNextPage}
              className={`inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isSelf
                  ? 'bg-blue-600 hover:bg-blue-700 focus-visible:outline-blue-600'
                  : 'bg-slate-900 hover:bg-slate-800 focus-visible:outline-slate-900'
              }`}
            >
              {page < totalPages - 1
                ? '次の10問へ'
                : isSelf
                  ? '相手の基本属性・診断へ進む'
                  : '診断結果セットを表示する'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
