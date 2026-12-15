import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Edit3,
  GitCompare,
  RotateCcw,
  UserPlus,
} from 'lucide-react';
import {
  AnswerMap,
  calculateFactorResults,
  decodeShareCode,
  encodeShareCode,
  extractScoreRecord,
  FACTORS,
  formatResultSummaryText,
  PARTNER_QUESTIONS,
  RespondentProfile,
  SELF_QUESTIONS,
  SharedPairPayload,
} from '../data/ffpq50';
import { downloadResultSetPng } from '../utils/exportResultImage';
import { RadarChart } from './RadarChart';

interface ResultSetViewProps {
  selfProfile: RespondentProfile;
  partnerProfile: RespondentProfile;
  selfAnswers: AnswerMap;
  partnerAnswers: AnswerMap;
  completedAt: string;
  onEditStep: (step: 'self-profile' | 'self-quiz' | 'partner-profile' | 'partner-quiz') => void;
  onEvaluateAnotherPartner: () => void;
  onResetAll: () => void;
}

export const ResultSetView: React.FC<ResultSetViewProps> = ({
  selfProfile,
  partnerProfile,
  selfAnswers,
  partnerAnswers,
  completedAt,
  onEditStep,
  onEvaluateAnotherPartner,
  onResetAll,
}) => {
  const [copied, setCopied] = useState(false);
  const [showPairMatcher, setShowPairMatcher] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [breakdownTab, setBreakdownTab] = useState<'self' | 'partner'>('self');
  const [partnerPasteInput, setPartnerPasteInput] = useState('');
  const [partnerImported, setPartnerImported] = useState<SharedPairPayload | null>(null);
  const [pasteError, setPasteError] = useState<string | null>(null);

  const selfResults = useMemo(
    () => calculateFactorResults(SELF_QUESTIONS, selfAnswers),
    [selfAnswers]
  );
  const partnerResults = useMemo(
    () => calculateFactorResults(PARTNER_QUESTIONS, partnerAnswers),
    [partnerAnswers]
  );

  const selfScores = useMemo(() => extractScoreRecord(selfResults), [selfResults]);
  const partnerScores = useMemo(() => extractScoreRecord(partnerResults), [partnerResults]);

  const payload: SharedPairPayload = useMemo(
    () => ({
      selfProfile,
      partnerProfile,
      selfScores,
      partnerScores,
      completedAt,
    }),
    [selfProfile, partnerProfile, selfScores, partnerScores, completedAt]
  );

  const shareCode = useMemo(() => encodeShareCode(payload), [payload]);

  const formattedDate = useMemo(() => {
    return new Date(completedAt).toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [completedAt]);

  const handleCopyText = async () => {
    const text = formatResultSummaryText(payload);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDecodePartner = () => {
    const decoded = decodeShareCode(partnerPasteInput.trim());
    if (!decoded) {
      setPasteError('照合コード（FFPQ1:...）を認識できませんでした。相手がコピーしたテキストまたはコードを貼り付けてください。');
      setPartnerImported(null);
      return;
    }
    setPasteError(null);
    setPartnerImported(decoded);
  };

  const selfDisplayName = selfProfile.label ? `あなた（${selfProfile.label}）` : 'あなた（回答者）';
  const partnerDisplayName = partnerProfile.label ? `相手（${partnerProfile.label}）` : '相手（パートナー）';

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6 sm:py-8">
      {/* Action Toolbar (excluded from print/screenshot card) */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white px-4 py-3.5 sm:px-6">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            診断が完了しました
          </p>
          <p className="text-xs text-slate-500">
            下の結果セット枠をそのままスクリーンショットするか、「画像(PNG)で保存」をお使いください。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadResultSetPng(payload)}
            className="inline-flex min-h-[42px] items-center gap-2 bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap sm:text-sm"
          >
            <Download className="h-4 w-4" />
            画像(PNG)で保存
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex min-h-[42px] items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:text-sm"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'コピーしました' : 'テキストコピー'}
          </button>

          <button
            type="button"
            onClick={onEvaluateAnotherPartner}
            className="inline-flex min-h-[42px] items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap sm:text-sm"
          >
            <UserPlus className="h-4 w-4 text-amber-600" />
            別の相手を評価する
          </button>

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 whitespace-nowrap sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            最初から
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SCREENSHOT-READY RESULT SET CARD                                      */}
      {/* Designed to capture both Self & Partner attributes + 5-factor scores   */}
      {/* cleanly in a single screenshot                                         */}
      {/* ===================================================================== */}
      <article
        id="result-set-card"
        className="border border-slate-300 bg-white"
        aria-label="FFPQ-50 性格特性診断 結果セット"
      >
        {/* Card Header */}
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                FFPQ-50 性格特性診断 結果セット
              </h1>
              <p className="mt-0.5 text-xs text-slate-600">
                自己評価（自分の性格特性）と他者評価（相手の性格特性）の5因子平均スコア比較
              </p>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-500">
              {formattedDate}
            </div>
          </div>
        </div>

        {/* Demographic Pair Strip */}
        <div className="grid grid-cols-1 divide-y divide-slate-200 border-b border-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {/* Self Profile */}
          <div className="px-5 py-4 sm:px-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-600" aria-hidden="true" />
                <span className="text-xs font-bold text-blue-700">自分の基本属性（自己評価）</span>
              </div>
              <button
                type="button"
                onClick={() => onEditStep('self-profile')}
                className="no-print inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700"
              >
                <Edit3 className="h-3 w-3" />
                修正
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-slate-900 sm:text-base">
              {selfProfile.label && (
                <>
                  <span className="font-bold">{selfProfile.label}</span>
                  <span className="text-slate-300" aria-hidden="true">/</span>
                </>
              )}
              <span>
                性別：<strong className="font-semibold">{selfProfile.gender}</strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span>
                年齢：<strong className="font-mono font-semibold tabular-nums">{selfProfile.age}</strong> 歳
              </span>
            </div>
          </div>

          {/* Partner Profile */}
          <div className="px-5 py-4 sm:px-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rotate-45 bg-amber-600" aria-hidden="true" />
                <span className="text-xs font-bold text-amber-700">相手の基本属性（他者評価）</span>
              </div>
              <button
                type="button"
                onClick={() => onEditStep('partner-profile')}
                className="no-print inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700"
              >
                <Edit3 className="h-3 w-3" />
                修正
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-slate-900 sm:text-base">
              {partnerProfile.label && (
                <>
                  <span className="font-bold">{partnerProfile.label}</span>
                  <span className="text-slate-300" aria-hidden="true">/</span>
                </>
              )}
              <span>
                性別：<strong className="font-semibold">{partnerProfile.gender}</strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span>
                年齢：<strong className="font-mono font-semibold tabular-nums">{partnerProfile.age}</strong> 歳
              </span>
              {partnerProfile.relationship && (
                <>
                  <span className="text-slate-300" aria-hidden="true">/</span>
                  <span className="text-xs text-slate-600">間柄：{partnerProfile.relationship}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Result Grid: Radar Chart + 5-Factor Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Radar Chart Column */}
          <div className="flex flex-col items-center justify-center border-b border-slate-200 px-5 py-6 lg:col-span-5 lg:border-r lg:border-b-0">
            <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
              5因子プロフィール比較（1.00 〜 5.00）
            </h2>
            <RadarChart
              series={[
                {
                  label: selfDisplayName,
                  scores: selfScores,
                  strokeColor: '#2563EB',
                  fillColor: 'rgba(37, 99, 235, 0.16)',
                  markerShape: 'circle',
                },
                {
                  label: partnerDisplayName,
                  scores: partnerScores,
                  strokeColor: '#D97706',
                  fillColor: 'rgba(217, 119, 6, 0.13)',
                  dashed: true,
                  markerShape: 'diamond',
                },
              ]}
            />
          </div>

          {/* 5-Factor Score Table Column */}
          <div className="flex flex-col justify-between px-5 py-5 sm:px-7 lg:col-span-7">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  5因子別 平均スコア一覧（各10問）
                </h2>
                <span className="font-mono text-xs text-slate-500">範囲: 1.00 – 5.00</span>
              </div>

              <div className="overflow-x-auto border border-slate-200">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="px-3.5 py-2.5">因子</th>
                      <th className="px-3 py-2.5 text-right text-blue-700 whitespace-nowrap">
                        自分 平均
                      </th>
                      <th className="px-3 py-2.5 text-right text-amber-700 whitespace-nowrap">
                        相手 平均
                      </th>
                      <th className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        差 (自分−相手)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {FACTORS.map((factor) => {
                      const s = selfScores[factor.key];
                      const p = partnerScores[factor.key];
                      const diff = s - p;
                      const diffText = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`;
                      const sPct = ((s - 1) / 4) * 100;
                      const pPct = ((p - 1) / 4) * 100;
                      const minPct = Math.min(sPct, pPct);
                      const gapWidth = Math.abs(sPct - pPct);

                      return (
                        <tr key={factor.key} className="bg-white">
                          <td className="px-3.5 py-3">
                            <div className="text-sm font-bold text-slate-900">{factor.name}</div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {factor.lowTendency.split('・')[0]} ⇄ {factor.highTendency.split('・')[0]}
                            </div>
                            {/* Dual-point scale bar */}
                            <div className="relative mt-2 h-1.5 w-full max-w-[190px] bg-slate-100">
                              <div
                                className="absolute top-0 h-full bg-slate-300"
                                style={{ left: `${minPct}%`, width: `${gapWidth}%` }}
                              />
                              <span
                                className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-blue-600"
                                style={{ left: `${sPct}%` }}
                                title={`自分: ${s.toFixed(2)}`}
                              />
                              <span
                                className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white bg-amber-600"
                                style={{ left: `${pPct}%` }}
                                title={`相手: ${p.toFixed(2)}`}
                              />
                            </div>
                          </td>

                          <td className="px-3 py-3 text-right align-middle font-mono text-base font-bold tabular-nums text-blue-700 sm:text-lg">
                            {s.toFixed(2)}
                          </td>

                          <td className="px-3 py-3 text-right align-middle font-mono text-base font-bold tabular-nums text-amber-700 sm:text-lg">
                            {p.toFixed(2)}
                          </td>

                          <td className="px-3.5 py-3 text-right align-middle font-mono text-sm font-semibold tabular-nums text-slate-700">
                            {diffText}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Scoring Methodology Note */}
            <div className="mt-4 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
              <p>
                算出方法：FFPQ-50（5因子×各10問・5段階評定）。逆転項目は採点基準に従い反転処理（6 − 回答値）を行ったうえで、各因子10項目の平均点を算出しています。
              </p>
              <p className="mt-1">
                ※「統制性」はFFPQ-50の採点基準に基づき、数値が高いほど自由奔放・なりゆき任せ傾向、低いほど計画的・几帳面傾向を表します。
              </p>
            </div>
          </div>
        </div>
      </article>

      {/* ===================================================================== */}
      {/* SECONDARY UTILITIES (Outside Screenshot Frame)                        */}
      {/* ===================================================================== */}
      <div className="no-print mt-6 space-y-4">
        {/* Quick Edit Links */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span>回答の修正：</span>
          <button
            type="button"
            onClick={() => onEditStep('self-quiz')}
            className="underline underline-offset-2 hover:text-slate-900"
          >
            自分の診断（50問）を見直す
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onEditStep('partner-quiz')}
            className="underline underline-offset-2 hover:text-slate-900"
          >
            相手の診断（50問）を見直す
          </button>
        </div>

        {/* Pair Cross-Check Tool (Optional) */}
        <div className="border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowPairMatcher((prev) => !prev)}
            className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50"
            aria-expanded={showPairMatcher}
          >
            <div className="flex items-center gap-2.5">
              <GitCompare className="h-4 w-4 text-slate-600" />
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  2人目の結果と「お互いの認識のずれ」を照合する（任意）
                </div>
                <div className="text-xs text-slate-500">
                  相手の端末で出力されたテキスト（照合コード）を貼り付けると、双方の自己評価と他者評価のギャップを確認できます
                </div>
              </div>
            </div>
            {showPairMatcher ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
            )}
          </button>

          {showPairMatcher && (
            <div className="border-t border-slate-200 px-5 py-5">
              <div className="mb-4 border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-xs font-semibold text-slate-700">あなたの照合コード</div>
                <p className="mt-1 break-all font-mono text-[11px] text-slate-600">{shareCode}</p>
              </div>

              <label htmlFor="partner-paste" className="block text-xs font-semibold text-slate-800">
                相手の結果テキスト（または照合コード FFPQ1:...）を貼り付け
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <textarea
                  id="partner-paste"
                  rows={2}
                  value={partnerPasteInput}
                  onChange={(e) => setPartnerPasteInput(e.target.value)}
                  placeholder="相手がコピーしたテキスト全体、または FFPQ1:... から始まるコードを貼り付けてください"
                  className="w-full border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleDecodePartner}
                  className="min-h-[44px] shrink-0 bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  照合する
                </button>
              </div>

              {pasteError && (
                <p className="mt-2 text-xs font-medium text-rose-600">{pasteError}</p>
              )}

              {partnerImported && (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Perception Gap on Person A (You) */}
                  <div className="border border-slate-200 p-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {selfDisplayName} に対する認識のずれ
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      あなたの自己評価 vs 相手から見たあなたの評価
                    </p>
                    <table className="mt-3 w-full border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 text-left">因子</th>
                          <th className="py-2 text-right text-blue-700">自分の自己評価</th>
                          <th className="py-2 text-right text-amber-700">相手から見た自分</th>
                          <th className="py-2 text-right">ずれ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {FACTORS.map((f) => {
                          const a = selfScores[f.key];
                          const b = partnerImported.partnerScores[f.key];
                          const d = a - b;
                          return (
                            <tr key={f.key}>
                              <td className="py-2 font-semibold text-slate-800">{f.name}</td>
                              <td className="py-2 text-right font-mono tabular-nums text-blue-700">
                                {a.toFixed(2)}
                              </td>
                              <td className="py-2 text-right font-mono tabular-nums text-amber-700">
                                {b.toFixed(2)}
                              </td>
                              <td className="py-2 text-right font-mono font-semibold tabular-nums text-slate-700">
                                {d >= 0 ? '+' : ''}{d.toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Perception Gap on Person B (Partner) */}
                  <div className="border border-slate-200 p-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {partnerDisplayName} に対する認識のずれ
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      相手の自己評価 vs あなたから見た相手の評価
                    </p>
                    <table className="mt-3 w-full border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 text-left">因子</th>
                          <th className="py-2 text-right text-blue-700">相手の自己評価</th>
                          <th className="py-2 text-right text-amber-700">自分から見た相手</th>
                          <th className="py-2 text-right">ずれ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {FACTORS.map((f) => {
                          const a = partnerImported.selfScores[f.key];
                          const b = partnerScores[f.key];
                          const d = a - b;
                          return (
                            <tr key={f.key}>
                              <td className="py-2 font-semibold text-slate-800">{f.name}</td>
                              <td className="py-2 text-right font-mono tabular-nums text-blue-700">
                                {a.toFixed(2)}
                              </td>
                              <td className="py-2 text-right font-mono tabular-nums text-amber-700">
                                {b.toFixed(2)}
                              </td>
                              <td className="py-2 text-right font-mono font-semibold tabular-nums text-slate-700">
                                {d >= 0 ? '+' : ''}{d.toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Itemized Scoring Breakdown (Audit Accordion) */}
        <div className="border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowBreakdown((prev) => !prev)}
            className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50"
            aria-expanded={showBreakdown}
          >
            <div>
              <div className="text-sm font-semibold text-slate-900">
                全100問の採点内訳・逆転項目処理を確認する
              </div>
              <div className="text-xs text-slate-500">
                各因子の10項目ごとの回答値と反転処理後の得点（調査確認用）
              </div>
            </div>
            {showBreakdown ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
            )}
          </button>

          {showBreakdown && (
            <div className="border-t border-slate-200 px-5 py-5">
              <div className="mb-4 inline-flex border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setBreakdownTab('self')}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    breakdownTab === 'self'
                      ? 'bg-white text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  自分の診断（50問）
                </button>
                <button
                  type="button"
                  onClick={() => setBreakdownTab('partner')}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    breakdownTab === 'partner'
                      ? 'bg-white text-amber-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  相手の診断（50問）
                </button>
              </div>

              <div className="space-y-6">
                {FACTORS.map((factor) => {
                  const res =
                    breakdownTab === 'self' ? selfResults[factor.key] : partnerResults[factor.key];
                  return (
                    <div key={factor.key} className="border border-slate-200">
                      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                        <span className="text-sm font-bold text-slate-900">{factor.name}</span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
                          合計 {res.sum} / 50点 · 平均 {res.average.toFixed(2)}
                        </span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {res.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 px-4 py-2 text-xs"
                          >
                            <div className="flex items-baseline gap-2.5 text-slate-800">
                              <span className="font-mono text-slate-400 tabular-nums">
                                {String(item.factorIndex).padStart(2, '0')}
                              </span>
                              <span>{item.text}</span>
                              {item.reverse && (
                                <span className="text-[11px] font-medium text-slate-500">
                                  （逆転項目）
                                </span>
                              )}
                            </div>
                            <div className="shrink-0 font-mono tabular-nums text-slate-600">
                              回答 {item.rawValue}
                              {item.reverse ? ` → ${item.scoredValue}` : ` = ${item.scoredValue}`}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
