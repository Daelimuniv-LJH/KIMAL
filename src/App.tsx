import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';

type Judgment = '합격' | '보충 시험' | '불합격';

interface CalculationResult {
  baseScore: number;
  bonusScore: number;
  passingScore: number;
  totalScore: number;
  judgment: Judgment;
  shortfall: number;
}

function roundScore(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function formatScore(value: number): string {
  const rounded = roundScore(value);
  return Number.isInteger(rounded) ? rounded.toString() : rounded.toString();
}

export default function App() {
  const [baseInput, setBaseInput] = useState('');
  const [bonusInput, setBonusInput] = useState('');
  const [passingInput, setPassingInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const rawValues = [baseInput, bonusInput, passingInput];
    const hasEmpty = rawValues.some((val) => val.trim() === '');

    if (hasEmpty) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const baseScore = Number(baseInput);
    const bonusScore = Number(bonusInput);
    const passingScore = Number(passingInput);

    if (
      !Number.isFinite(baseScore) ||
      !Number.isFinite(bonusScore) ||
      !Number.isFinite(passingScore) ||
      baseScore < 0 ||
      bonusScore < 0 ||
      passingScore < 0
    ) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const totalScore = roundScore(baseScore + bonusScore);
    const supplementLowerBound = roundScore(passingScore - 10);

    let judgment: Judgment;
    if (totalScore >= passingScore) {
      judgment = '합격';
    } else if (totalScore >= supplementLowerBound) {
      judgment = '보충 시험';
    } else {
      judgment = '불합격';
    }

    const shortfall =
      judgment === '합격' ? 0 : roundScore(passingScore - totalScore);

    setErrorMessage(null);
    setResult({
      baseScore: roundScore(baseScore),
      bonusScore: roundScore(bonusScore),
      passingScore: roundScore(passingScore),
      totalScore,
      judgment,
      shortfall,
    });
  };

  const handleReset = () => {
    setBaseInput('');
    setBonusInput('');
    setPassingInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const previewPassingNum =
    passingInput.trim() !== '' &&
    Number.isFinite(Number(passingInput)) &&
    Number(passingInput) >= 0
      ? roundScore(Number(passingInput))
      : null;

  const activePassing = result?.passingScore ?? previewPassingNum;

  const getScaleMetrics = (calc: CalculationResult) => {
    const maxScale = Math.max(
      calc.passingScore * 1.25,
      calc.totalScore * 1.1,
      calc.passingScore + 20,
      100
    );
    const lowerBound = Math.max(0, roundScore(calc.passingScore - 10));
    const failWidthPct = (lowerBound / maxScale) * 100;
    const suppWidthPct = ((calc.passingScore - lowerBound) / maxScale) * 100;
    const passWidthPct = Math.max(0, 100 - failWidthPct - suppWidthPct);
    const markerPct = Math.min(100, Math.max(0, (calc.totalScore / maxScale) * 100));
    const passLinePct = (calc.passingScore / maxScale) * 100;
    const lowerLinePct = (lowerBound / maxScale) * 100;

    return {
      maxScale,
      lowerBound,
      failWidthPct,
      suppWidthPct,
      passWidthPct,
      markerPct,
      passLinePct,
      lowerLinePct,
    };
  };

  const judgmentStyles: Record<
    Judgment,
    {
      surface: string;
      text: string;
      subtext: string;
      icon: React.ReactNode;
    }
  > = {
    합격: {
      surface: 'bg-emerald-50 border-emerald-200',
      text: 'text-emerald-800',
      subtext: 'text-emerald-700',
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />,
    },
    '보충 시험': {
      surface: 'bg-amber-50 border-amber-200',
      text: 'text-amber-900',
      subtext: 'text-amber-800',
      icon: <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" aria-hidden="true" />,
    },
    불합격: {
      surface: 'bg-rose-50 border-rose-200',
      text: 'text-rose-900',
      subtext: 'text-rose-800',
      icon: <XCircle className="w-6 h-6 text-rose-600 shrink-0" aria-hidden="true" />,
    },
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* 맨 위 제목 줄: 앱 제목·유형 + 같은 줄 오른쪽 끝 제작자 표기 */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            합격 점수 계산기 (A형)
          </h1>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 이종혁
          </span>
        </div>
      </header>

      {/* 메인 2단 평가 작업 영역 */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 좌측: 점수 입력 패널 */}
          <section
            aria-label="점수 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="pb-5 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  점수 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  각 항목에 0 이상의 점수를 입력한 뒤 계산하기를 누르세요.
                </p>
              </div>

              <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="base-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    기본 점수
                  </label>
                  <div className="relative">
                    <input
                      id="base-score"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      placeholder="예: 70"
                      value={baseInput}
                      onChange={(e) => setBaseInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-base text-slate-900 font-mono-num placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bonus-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    가산점
                  </label>
                  <div className="relative">
                    <input
                      id="bonus-score"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      placeholder="예: 5"
                      value={bonusInput}
                      onChange={(e) => setBonusInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-base text-slate-900 font-mono-num placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="passing-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    합격 기준 점수
                  </label>
                  <div className="relative">
                    <input
                      id="passing-score"
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      placeholder="예: 80"
                      value={passingInput}
                      onChange={(e) => setPassingInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-base text-slate-900 font-mono-num placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 active:translate-y-[0.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Calculator className="w-4 h-4" aria-hidden="true" />
                    계산하기
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    초기화
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* 우측: 판정 결과 및 기준 안내 패널 */}
          <section
            aria-label="계산 및 판정 결과"
            aria-live="polite"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="pb-5 border-b border-slate-100 flex items-center justify-between gap-4">
                <h2 className="text-base font-semibold text-slate-900">
                  판정 결과
                </h2>
                <span className="text-xs text-slate-500 font-mono-num">
                  총점 = 기본 점수 + 가산점
                </span>
              </div>

              {/* 상태 1: 입력 검증 오류 */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-5 py-6 flex items-center gap-3.5 text-rose-900"
                >
                  <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-base font-semibold">{errorMessage}</p>
                    <p className="mt-0.5 text-sm text-rose-700">
                      빈칸이 있거나 음수가 입력된 항목이 있는지 확인해 주세요.
                    </p>
                  </div>
                </div>
              )}

              {/* 상태 2: 계산 완료 결과 */}
              {!errorMessage && result && (
                <div className="mt-6 space-y-6">
                  {/* 총점 + 판정 핵심 요약 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-5 py-4">
                      <p className="text-xs font-medium text-slate-500">총점</p>
                      <div className="mt-1.5 flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono-num">
                          {formatScore(result.totalScore)}
                        </span>
                        <span className="text-base font-medium text-slate-500">
                          점
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500 font-mono-num">
                        {formatScore(result.baseScore)} + {formatScore(result.bonusScore)} ={' '}
                        {formatScore(result.totalScore)}점
                      </p>
                    </div>

                    <div
                      className={`rounded-lg border px-5 py-4 flex flex-col justify-between ${judgmentStyles[result.judgment].surface}`}
                    >
                      <p className={`text-xs font-medium ${judgmentStyles[result.judgment].subtext}`}>
                        판정
                      </p>
                      <div className="mt-1.5 flex items-center gap-2.5">
                        {judgmentStyles[result.judgment].icon}
                        <span
                          className={`text-2xl sm:text-3xl font-bold tracking-tight ${judgmentStyles[result.judgment].text}`}
                        >
                          {result.judgment}
                        </span>
                      </div>
                      {result.judgment !== '합격' ? (
                        <p
                          className={`mt-2 text-sm font-semibold ${judgmentStyles[result.judgment].subtext}`}
                        >
                          합격까지 {formatScore(result.shortfall)}점 부족
                        </p>
                      ) : (
                        <p className="mt-2 text-xs text-emerald-700 font-mono-num">
                          기준 점수 {formatScore(result.passingScore)}점 이상 충족
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 시각적 점수 구간 막대 */}
                  {(() => {
                    const m = getScaleMetrics(result);
                    const svgWidth = 480;
                    const barX = 12;
                    const barW = 456;
                    const barY = 28;
                    const barH = 12;
                    const failW = (m.failWidthPct / 100) * barW;
                    const suppW = (m.suppWidthPct / 100) * barW;
                    const passW = Math.max(0, barW - failW - suppW);
                    const markerX = barX + (m.markerPct / 100) * barW;
                    const lowerX = barX + (m.lowerLinePct / 100) * barW;
                    const passX = barX + (m.passLinePct / 100) * barW;
                    const markerColorHex =
                      result.judgment === '합격'
                        ? '#059669'
                        : result.judgment === '보충 시험'
                          ? '#D97706'
                          : '#E11D48';

                    return (
                      <div className="pt-2">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                          <span>점수 구간 위치</span>
                          <span className="font-mono-num">
                            합격 기준 {formatScore(result.passingScore)}점
                          </span>
                        </div>
                        <svg
                          viewBox={`0 0 ${svgWidth} 62`}
                          className="w-full h-auto overflow-visible"
                          role="img"
                          aria-label={`총점 ${formatScore(result.totalScore)}점, 합격 기준 ${formatScore(result.passingScore)}점`}
                        >
                          {/* 구간 막대 */}
                          <clipPath id="score-bar-clip">
                            <rect x={barX} y={barY} width={barW} height={barH} rx="6" />
                          </clipPath>
                          <g clipPath="url(#score-bar-clip)">
                            {failW > 0 && (
                              <rect x={barX} y={barY} width={failW} height={barH} fill="#FECDD3" />
                            )}
                            {suppW > 0 && (
                              <rect
                                x={barX + failW}
                                y={barY}
                                width={suppW}
                                height={barH}
                                fill="#FCD34D"
                              />
                            )}
                            <rect
                              x={barX + failW + suppW}
                              y={barY}
                              width={passW}
                              height={barH}
                              fill="#34D399"
                            />
                          </g>
                          <rect
                            x={barX}
                            y={barY}
                            width={barW}
                            height={barH}
                            rx="6"
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="1"
                          />

                          {/* 현재 총점 마커 */}
                          <rect
                            x={Math.min(Math.max(markerX - 24, 0), svgWidth - 48)}
                            y="2"
                            width="48"
                            height="18"
                            rx="4"
                            fill={markerColorHex}
                          />
                          <text
                            x={Math.min(Math.max(markerX, 24), svgWidth - 24)}
                            y="14"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="10"
                            fontWeight="600"
                            className="font-mono-num"
                          >
                            {formatScore(result.totalScore)}점
                          </text>
                          <line
                            x1={markerX}
                            y1="20"
                            x2={markerX}
                            y2={barY + barH}
                            stroke={markerColorHex}
                            strokeWidth="2"
                          />

                          {/* 기준 눈금 레이블 */}
                          <text
                            x={barX}
                            y="56"
                            textAnchor="start"
                            fill="#64748B"
                            fontSize="10"
                            className="font-mono-num"
                          >
                            0
                          </text>
                          {result.passingScore - 10 > 0 && (
                            <text
                              x={lowerX}
                              y="56"
                              textAnchor="middle"
                              fill="#64748B"
                              fontSize="10"
                              className="font-mono-num"
                            >
                              {formatScore(m.lowerBound)}
                            </text>
                          )}
                          {result.passingScore > 0 && (
                            <text
                              x={passX}
                              y="56"
                              textAnchor="middle"
                              fill="#334155"
                              fontSize="10"
                              fontWeight="600"
                              className="font-mono-num"
                            >
                              {formatScore(result.passingScore)}
                            </text>
                          )}
                        </svg>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* 상태 3: 초기 대기 상태 */}
              {!errorMessage && !result && (
                <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-5 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    왼쪽 입력칸에 점수를 입력하고 &lsquo;계산하기&rsquo; 버튼을 눌러 주세요.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    총점 계산과 함께 합격·보충 시험·불합격 판정 및 부족 점수가 표시됩니다.
                  </p>
                </div>
              )}
            </div>

            {/* 하단: 판정 기준 표 (구분선으로 분리) */}
            <div className="mt-8 pt-5 border-t border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                판정 기준 안내
              </h3>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-2 flex items-center justify-between gap-4">
                  <span className="font-medium text-emerald-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    합격
                  </span>
                  <span className="text-slate-600 font-mono-num text-xs sm:text-sm">
                    {activePassing !== null
                      ? `총점 ≥ ${formatScore(activePassing)}점`
                      : '총점 ≥ 합격 기준 점수'}
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <span className="font-medium text-amber-700 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    보충 시험
                  </span>
                  <span className="text-slate-600 font-mono-num text-xs sm:text-sm">
                    {activePassing !== null
                      ? `${formatScore(roundScore(activePassing - 10))}점 ≤ 총점 < ${formatScore(activePassing)}점`
                      : '기준 점수 - 10 ≤ 총점 < 기준 점수'}
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <span className="font-medium text-rose-700 flex items-center gap-2">
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    불합격
                  </span>
                  <span className="text-slate-600 font-mono-num text-xs sm:text-sm">
                    {activePassing !== null
                      ? `총점 < ${formatScore(roundScore(activePassing - 10))}점`
                      : '기준 점수 - 10 미만'}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
