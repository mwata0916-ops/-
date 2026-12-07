import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GenderOption, RespondentProfile, TargetRole } from '../data/ffpq50';

interface AttributeFormProps {
  role: TargetRole;
  profile: RespondentProfile;
  onChange: (updated: RespondentProfile) => void;
  onNext: () => void;
  onBack?: () => void;
}

const GENDER_OPTIONS: GenderOption[] = ['男性', '女性', 'その他', '回答しない'];
const RELATIONSHIP_OPTIONS = ['友人', '恋人・パートナー', '配偶者', '家族', '同僚・知人', 'その他'];

export const AttributeForm: React.FC<AttributeFormProps> = ({
  role,
  profile,
  onChange,
  onNext,
  onBack,
}) => {
  const [error, setError] = useState<string | null>(null);

  const isSelf = role === 'self';
  const title = isSelf ? 'Step 1. あなた（回答者）の基本属性' : 'Step 3. 相手（パートナー）の基本属性';
  const description = isSelf
    ? 'はじめに、あなたご自身の性別と年齢をご入力ください。このあと自分の性格特性に関する50問の診断に進みます。'
    : 'ここからは、ペアとなる相手の方についての回答になります。相手の基本属性をご入力のうえ、相手の性格特性（50問）にお進みください。';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.gender) {
      setError('性別を選択してください。');
      return;
    }
    const ageNum = Number(profile.age);
    if (!profile.age.trim() || Number.isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum < 5 || ageNum > 120) {
      setError('年齢を半角数字（5〜120歳）で入力してください。');
      return;
    }
    setError(null);
    onNext();
  };

  return (
    <section className="mx-auto w-full max-w-[720px] px-4 py-6 sm:px-6 sm:py-10">
      <div className="border border-slate-200 bg-white p-6 sm:p-8">
        <div className="border-b border-slate-200 pb-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{isSelf ? 'セクション 1 / 4' : 'セクション 3 / 4'}</span>
            <span aria-hidden="true">·</span>
            <span>基本属性の入力</span>
          </div>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl [text-wrap:balance]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          {/* Gender */}
          <div>
            <label className="block text-sm font-semibold text-slate-900">
              {isSelf ? 'あなたの性別' : '相手の性別'}
              <span className="ml-1.5 text-xs font-medium text-rose-600">必須</span>
            </label>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {GENDER_OPTIONS.map((option) => {
                const selected = profile.gender === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      onChange({ ...profile, gender: option });
                      if (error) setError(null);
                    }}
                    className={`min-h-[44px] border px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      selected
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                    aria-pressed={selected}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Age */}
          <div>
            <label htmlFor={`age-${role}`} className="block text-sm font-semibold text-slate-900">
              {isSelf ? 'あなたの年齢' : '相手の年齢'}
              <span className="ml-1.5 text-xs font-medium text-rose-600">必須</span>
            </label>
            <div className="mt-2 flex items-center gap-2.5">
              <input
                id={`age-${role}`}
                type="number"
                inputMode="numeric"
                min={5}
                max={120}
                placeholder="例: 24"
                value={profile.age}
                onChange={(e) => {
                  onChange({ ...profile, age: e.target.value });
                  if (error) setError(null);
                }}
                className="min-h-[44px] w-36 border border-slate-300 bg-white px-3.5 py-2 font-mono text-base tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <span className="text-sm text-slate-600">歳</span>
            </div>
          </div>

          {/* Optional label/nickname */}
          <div>
            <label htmlFor={`label-${role}`} className="block text-sm font-semibold text-slate-900">
              {isSelf ? 'ニックネーム・識別名' : '相手のニックネーム・識別名'}
              <span className="ml-2 text-xs font-normal text-slate-500">任意（結果スクリーンショットに表示されます）</span>
            </label>
            <input
              id={`label-${role}`}
              type="text"
              maxLength={30}
              placeholder={isSelf ? '例: Aさん / たろう' : '例: Bさん / はなこ'}
              value={profile.label}
              onChange={(e) => onChange({ ...profile, label: e.target.value })}
              className="mt-2 min-h-[44px] w-full max-w-sm border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Optional relationship for partner */}
          {!isSelf && (
            <div>
              <label className="block text-sm font-semibold text-slate-900">
                相手との関係性
                <span className="ml-2 text-xs font-normal text-slate-500">任意</span>
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {RELATIONSHIP_OPTIONS.map((rel) => {
                  const selected = profile.relationship === rel;
                  return (
                    <button
                      key={rel}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...profile,
                          relationship: selected ? '' : rel,
                        })
                      }
                      className={`min-h-[40px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                      aria-pressed={selected}
                    >
                      {rel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[44px] items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" />
                前の回答へ戻る
              </button>
            ) : (
              <span className="text-xs text-slate-500">回答内容は端末内でのみ処理されます</span>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {isSelf ? '自分の性格特性診断（50問）へ進む' : '相手の性格特性診断（50問）へ進む'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
