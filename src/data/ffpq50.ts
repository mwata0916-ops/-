export type FactorKey =
  | 'emotionality'
  | 'extraversion'
  | 'control'
  | 'attachment'
  | 'playfulness';

export type TargetRole = 'self' | 'partner';

export type GenderOption = '男性' | '女性' | 'その他' | '回答しない';

export interface RespondentProfile {
  gender: GenderOption | '';
  age: string;
  label: string; // Optional nickname or identifier for screenshot clarity
  relationship?: string; // Optional relationship label for partner
}

export interface QuestionItem {
  id: string;
  factor: FactorKey;
  factorIndex: number; // 1..10 within its factor
  text: string;
  reverse: boolean;
}

export interface FactorDefinition {
  key: FactorKey;
  name: string;
  shortName: string;
  english: string;
  highTendency: string;
  lowTendency: string;
  note?: string;
}

export const FACTORS: FactorDefinition[] = [
  {
    key: 'emotionality',
    name: '情動性',
    shortName: '情動性',
    english: 'Emotionality',
    highTendency: '繊細・不安を感じやすい・感受性が豊か',
    lowTendency: '情緒が安定・楽観的・動じにくい',
  },
  {
    key: 'extraversion',
    name: '外向性',
    shortName: '外向性',
    english: 'Extraversion',
    highTendency: '社交的・活動的・にぎやかな場を好む',
    lowTendency: '物静か・控えめ・一人の時間を好む',
  },
  {
    key: 'control',
    name: '統制性',
    shortName: '統制性',
    english: 'Control (FFPQ-50)',
    highTendency: '自由奔放・なりゆき任せ・柔軟',
    lowTendency: '計画的・几帳面・自己統制が強い',
    note: '※FFPQ-50の逆転基準に準拠（点数が高いほど非統制・自由奔放傾向、低いほど計画的・几帳面傾向）',
  },
  {
    key: 'attachment',
    name: '愛着性',
    shortName: '愛着性',
    english: 'Attachment',
    highTendency: '温厚・親切・協調的・共感性が高い',
    lowTendency: '率直・マイペース・批判的思考',
  },
  {
    key: 'playfulness',
    name: '遊戯性',
    shortName: '遊戯性',
    english: 'Playfulness',
    highTendency: '好奇心旺盛・想像力豊か・独創的',
    lowTendency: '現実的・堅実・慣習を重んじる',
  },
];

export const LIKERT_SCALE: { value: number; label: string; shortLabel: string }[] = [
  { value: 1, label: '全くあてはまらない', shortLabel: '全くない' },
  { value: 2, label: 'あまりあてはまらない', shortLabel: 'あまりない' },
  { value: 3, label: 'どちらともいえない', shortLabel: 'どちらとも' },
  { value: 4, label: 'ややあてはまる', shortLabel: 'ややあてはまる' },
  { value: 5, label: '非常にあてはまる', shortLabel: '非常にあてはまる' },
];

export const SELF_QUESTIONS_BY_FACTOR: Record<FactorKey, Omit<QuestionItem, 'id' | 'factor'>[]> = {
  emotionality: [
    { factorIndex: 1, text: '憂鬱になりやすい', reverse: false },
    { factorIndex: 2, text: '自分がみじめな人間に思える', reverse: false },
    { factorIndex: 3, text: 'ものごとがうまく行かないのではないかと，よく心配する', reverse: false },
    { factorIndex: 4, text: '小さなことにはくよくよしない', reverse: true },
    { factorIndex: 5, text: '見捨てられた感じがする', reverse: false },
    { factorIndex: 6, text: '自分には全然価値がないように思えることがある', reverse: false },
    { factorIndex: 7, text: '陽気になったり陰気になったり，気分が変りやすい', reverse: false },
    { factorIndex: 8, text: 'よく緊張する', reverse: false },
    { factorIndex: 9, text: '明るいときと暗いときの気分の差が大きい', reverse: false },
    { factorIndex: 10, text: '緊張してふるえるようなことはない', reverse: true },
  ],
  extraversion: [
    { factorIndex: 1, text: '大勢でわいわい騒ぐのが好きである', reverse: false },
    { factorIndex: 2, text: '地味で目立つことはない', reverse: true },
    { factorIndex: 3, text: 'にぎやかな所が好きである', reverse: false },
    { factorIndex: 4, text: '大勢の人の中にいるのが好きである', reverse: false },
    { factorIndex: 5, text: 'もの静かである', reverse: true },
    { factorIndex: 6, text: '人の上に立つことが多い', reverse: false },
    { factorIndex: 7, text: '人に指示を与えるような立場に立つことが多い', reverse: false },
    { factorIndex: 8, text: 'じっとしているのが嫌いである', reverse: false },
    { factorIndex: 9, text: '人から注目されるとうれしい', reverse: false },
    { factorIndex: 10, text: 'スポーツ観戦で我を忘れて応援することがある', reverse: false },
  ],
  control: [
    { factorIndex: 1, text: 'あまりきっちりした人間ではない', reverse: false },
    { factorIndex: 2, text: '仕事を投げやりにしてしまうことがある', reverse: false },
    { factorIndex: 3, text: 'よく考えてから行動する', reverse: true },
    { factorIndex: 4, text: '仕事は計画的にするようにしている', reverse: true },
    { factorIndex: 5, text: '責任感が乏しいといわれることがある', reverse: false },
    { factorIndex: 6, text: 'まじめな努力家である', reverse: true },
    { factorIndex: 7, text: '根気が続かないほうである', reverse: false },
    { factorIndex: 8, text: '几帳面である', reverse: true },
    { factorIndex: 9, text: 'しんどいことはやりたくない', reverse: false },
    { factorIndex: 10, text: '欲望のままに行動してしまうようなことは，ほとんどない', reverse: true },
  ],
  attachment: [
    { factorIndex: 1, text: '誰に対しても優しく親切にふるまうようにしている', reverse: false },
    { factorIndex: 2, text: '人には暖かく友好的に接している', reverse: false },
    { factorIndex: 3, text: '人の気持ちを積極的に理解しようとは思わない', reverse: true },
    { factorIndex: 4, text: 'あまり親切な人間ではない', reverse: true },
    { factorIndex: 5, text: '人情深いほうだと思う', reverse: false },
    { factorIndex: 6, text: '人のよろこびを自分のことのように喜べる', reverse: false },
    { factorIndex: 7, text: 'どうしても好きになれない人がたくさんいる', reverse: true },
    { factorIndex: 8, text: '出会った人はたいがい好きになる', reverse: false },
    { factorIndex: 9, text: '気配りをするほうである', reverse: false },
    { factorIndex: 10, text: '人を馬鹿にしているといわれることがある', reverse: true },
  ],
  playfulness: [
    { factorIndex: 1, text: '芸術作品に接すると鳥肌がたち興奮をおぼえることがある', reverse: false },
    { factorIndex: 2, text: '美や芸術にはあまり関心がない', reverse: true },
    { factorIndex: 3, text: '考えることは面白い', reverse: false },
    { factorIndex: 4, text: 'イメージがあふれ出てくる', reverse: false },
    { factorIndex: 5, text: '自分の感じたことを大切にする', reverse: false },
    { factorIndex: 6, text: '変わった人だとよくいわれる', reverse: false },
    { factorIndex: 7, text: '空想の世界をさまようことはほとんどない', reverse: true },
    { factorIndex: 8, text: '好奇心が強い', reverse: false },
    { factorIndex: 9, text: '好奇心が強い', reverse: false },
    { factorIndex: 10, text: '別世界に行ってみたい', reverse: false },
  ],
};

export const PARTNER_QUESTIONS_BY_FACTOR: Record<FactorKey, Omit<QuestionItem, 'id' | 'factor'>[]> = {
  extraversion: [
    { factorIndex: 1, text: '話し好き', reverse: false },
    { factorIndex: 2, text: '無口な', reverse: true },
    { factorIndex: 3, text: '陽気な', reverse: false },
    { factorIndex: 4, text: '外向的', reverse: false },
    { factorIndex: 5, text: '暗い', reverse: true },
    { factorIndex: 6, text: '無愛想な', reverse: true },
    { factorIndex: 7, text: '社交的', reverse: false },
    { factorIndex: 8, text: '人嫌い', reverse: true },
    { factorIndex: 9, text: '活動的な', reverse: false },
    { factorIndex: 10, text: '意思表示しない', reverse: true },
  ],
  emotionality: [
    { factorIndex: 1, text: '悩みがち', reverse: false },
    { factorIndex: 2, text: '不安になりやすい', reverse: false },
    { factorIndex: 3, text: '心配性', reverse: false },
    { factorIndex: 4, text: '気苦労の多い', reverse: false },
    { factorIndex: 5, text: '弱気になる', reverse: false },
    { factorIndex: 6, text: '傷つきやすい', reverse: false },
    { factorIndex: 7, text: '動揺しやすい', reverse: false },
    { factorIndex: 8, text: '神経質な', reverse: false },
    { factorIndex: 9, text: 'くよくよしない', reverse: true },
    { factorIndex: 10, text: '悲観的な', reverse: false },
  ],
  playfulness: [
    { factorIndex: 1, text: '独創的な', reverse: false },
    { factorIndex: 2, text: '多才な', reverse: false },
    { factorIndex: 3, text: '進歩的', reverse: false },
    { factorIndex: 4, text: '洞察力のある', reverse: false },
    { factorIndex: 5, text: '想像力に富んだ', reverse: false },
    { factorIndex: 6, text: '美的感覚に鋭い', reverse: false },
    { factorIndex: 7, text: '頭の回転が速い', reverse: false },
    { factorIndex: 8, text: '臨機応変な', reverse: false },
    { factorIndex: 9, text: '興味の広い', reverse: false },
    { factorIndex: 10, text: '好奇心がつよい', reverse: false },
  ],
  control: [
    { factorIndex: 1, text: 'いい加減な', reverse: false },
    { factorIndex: 2, text: 'ルーズな', reverse: false },
    { factorIndex: 3, text: '怠惰な', reverse: false },
    { factorIndex: 4, text: 'なりいきまかせ', reverse: false },
    { factorIndex: 5, text: '不精な', reverse: false },
    { factorIndex: 6, text: '計画性のある', reverse: true },
    { factorIndex: 7, text: '無頓着な', reverse: false },
    { factorIndex: 8, text: '軽率な', reverse: false },
    { factorIndex: 9, text: '勤勉な', reverse: true },
    { factorIndex: 10, text: '飽きっぽい', reverse: false },
  ],
  attachment: [
    { factorIndex: 1, text: '温和な', reverse: false },
    { factorIndex: 2, text: '短気な', reverse: true },
    { factorIndex: 3, text: '怒りっぽい', reverse: true },
    { factorIndex: 4, text: '寛大な', reverse: false },
    { factorIndex: 5, text: '親切な', reverse: false },
    { factorIndex: 6, text: '良心的な', reverse: false },
    { factorIndex: 7, text: '協力的な', reverse: false },
    { factorIndex: 8, text: 'とげがある', reverse: true },
    { factorIndex: 9, text: 'かんしゃくもち', reverse: true },
    { factorIndex: 10, text: '自己中心的', reverse: true },
  ],
};

/**
 * Interleave the 5 factors evenly across 50 questions (round-robin with rotated start)
 * so participants evaluate varied traits on every page rather than 10 consecutive items
 * from the same factor. Order is deterministic for stable question IDs & progress saving.
 */
function buildInterleavedList(
  role: TargetRole,
  source: Record<FactorKey, Omit<QuestionItem, 'id' | 'factor'>[]>,
  factorOrder: FactorKey[]
): QuestionItem[] {
  const list: QuestionItem[] = [];
  for (let i = 0; i < 10; i++) {
    for (let f = 0; f < factorOrder.length; f++) {
      const factor = factorOrder[(f + i) % factorOrder.length];
      const item = source[factor][i];
      list.push({
        id: `${role}_${factor}_${item.factorIndex}`,
        factor,
        factorIndex: item.factorIndex,
        text: item.text,
        reverse: item.reverse,
      });
    }
  }
  return list;
}

export const SELF_QUESTIONS: QuestionItem[] = buildInterleavedList(
  'self',
  SELF_QUESTIONS_BY_FACTOR,
  ['emotionality', 'extraversion', 'control', 'attachment', 'playfulness']
);

export const PARTNER_QUESTIONS: QuestionItem[] = buildInterleavedList(
  'partner',
  PARTNER_QUESTIONS_BY_FACTOR,
  ['extraversion', 'emotionality', 'playfulness', 'control', 'attachment']
);

export type AnswerMap = Record<string, number>;

export interface FactorScoreResult {
  factor: FactorDefinition;
  average: number;
  sum: number;
  answeredCount: number;
  items: {
    id: string;
    factorIndex: number;
    text: string;
    reverse: boolean;
    rawValue: number;
    scoredValue: number;
  }[];
}

export type FactorScoreRecord = Record<FactorKey, number>;

export function applyReverseScoring(rawValue: number, reverse: boolean): number {
  return reverse ? 6 - rawValue : rawValue;
}

export function calculateFactorResults(
  questions: QuestionItem[],
  answers: AnswerMap
): Record<FactorKey, FactorScoreResult> {
  const grouped: Record<FactorKey, FactorScoreResult> = {} as Record<FactorKey, FactorScoreResult>;

  for (const factorDef of FACTORS) {
    const factorItems = questions
      .filter((q) => q.factor === factorDef.key)
      .sort((a, b) => a.factorIndex - b.factorIndex);

    const scoredItems = factorItems.map((q) => {
      const rawValue = answers[q.id] ?? 0;
      const scoredValue = rawValue > 0 ? applyReverseScoring(rawValue, q.reverse) : 0;
      return {
        id: q.id,
        factorIndex: q.factorIndex,
        text: q.text,
        reverse: q.reverse,
        rawValue,
        scoredValue,
      };
    });

    const answered = scoredItems.filter((item) => item.rawValue > 0);
    const sum = answered.reduce((acc, item) => acc + item.scoredValue, 0);
    const average = answered.length > 0 ? sum / answered.length : 0;

    grouped[factorDef.key] = {
      factor: factorDef,
      average,
      sum,
      answeredCount: answered.length,
      items: scoredItems,
    };
  }

  return grouped;
}

export function extractScoreRecord(results: Record<FactorKey, FactorScoreResult>): FactorScoreRecord {
  return {
    emotionality: Number(results.emotionality.average.toFixed(2)),
    extraversion: Number(results.extraversion.average.toFixed(2)),
    control: Number(results.control.average.toFixed(2)),
    attachment: Number(results.attachment.average.toFixed(2)),
    playfulness: Number(results.playfulness.average.toFixed(2)),
  };
}

export interface SharedPairPayload {
  selfProfile: RespondentProfile;
  partnerProfile: RespondentProfile;
  selfScores: FactorScoreRecord;
  partnerScores: FactorScoreRecord;
  completedAt: string;
}

export function encodeShareCode(payload: SharedPairPayload): string {
  const compact = {
    s: [
      payload.selfProfile.gender,
      payload.selfProfile.age,
      payload.selfProfile.label,
      payload.selfScores.emotionality,
      payload.selfScores.extraversion,
      payload.selfScores.control,
      payload.selfScores.attachment,
      payload.selfScores.playfulness,
    ],
    p: [
      payload.partnerProfile.gender,
      payload.partnerProfile.age,
      payload.partnerProfile.label,
      payload.partnerProfile.relationship ?? '',
      payload.partnerScores.emotionality,
      payload.partnerScores.extraversion,
      payload.partnerScores.control,
      payload.partnerScores.attachment,
      payload.partnerScores.playfulness,
    ],
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `FFPQ1:${btoa(binary)}`;
}

export function decodeShareCode(raw: string): SharedPairPayload | null {
  try {
    const match = raw.match(/FFPQ1:([A-Za-z0-9+/=]+)/);
    if (!match) return null;
    const binary = atob(match[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed?.s) || !Array.isArray(parsed?.p)) return null;
    return {
      selfProfile: {
        gender: parsed.s[0] || '回答しない',
        age: String(parsed.s[1] || ''),
        label: String(parsed.s[2] || ''),
      },
      selfScores: {
        emotionality: Number(parsed.s[3]) || 0,
        extraversion: Number(parsed.s[4]) || 0,
        control: Number(parsed.s[5]) || 0,
        attachment: Number(parsed.s[6]) || 0,
        playfulness: Number(parsed.s[7]) || 0,
      },
      partnerProfile: {
        gender: parsed.p[0] || '回答しない',
        age: String(parsed.p[1] || ''),
        label: String(parsed.p[2] || ''),
        relationship: String(parsed.p[3] || ''),
      },
      partnerScores: {
        emotionality: Number(parsed.p[4]) || 0,
        extraversion: Number(parsed.p[5]) || 0,
        control: Number(parsed.p[6]) || 0,
        attachment: Number(parsed.p[7]) || 0,
        playfulness: Number(parsed.p[8]) || 0,
      },
      completedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function formatResultSummaryText(payload: SharedPairPayload): string {
  const selfName = payload.selfProfile.label ? `（${payload.selfProfile.label}）` : '';
  const partnerName = payload.partnerProfile.label ? `（${payload.partnerProfile.label}）` : '';
  const rel = payload.partnerProfile.relationship ? ` / 間柄: ${payload.partnerProfile.relationship}` : '';
  const code = encodeShareCode(payload);

  const lines = [
    '【FFPQ-50 性格特性診断 結果セット】',
    `回答者（自分）${selfName}: ${payload.selfProfile.gender} / ${payload.selfProfile.age}歳`,
    `対象者（相手）${partnerName}: ${payload.partnerProfile.gender} / ${payload.partnerProfile.age}歳${rel}`,
    '',
    '因子名 | 自分(自己評価) | 相手(他者評価) | 差(自分-相手)',
    ...FACTORS.map((f) => {
      const s = payload.selfScores[f.key];
      const p = payload.partnerScores[f.key];
      const diff = s - p;
      const diffStr = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`;
      return `${f.name}: ${s.toFixed(2)} / ${p.toFixed(2)} (差 ${diffStr})`;
    }),
    '',
    `照合コード: ${code}`,
  ];
  return lines.join('\n');
}
