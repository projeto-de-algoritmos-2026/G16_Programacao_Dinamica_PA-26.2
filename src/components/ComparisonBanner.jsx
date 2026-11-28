import React from 'react';

export default function ComparisonBanner({
  dpValue,
  greedyValue,
  valueLost,
  gainPercentage,
  unitLabel = 'pts',
  greedyMethodLabel = 'Algoritmo Ambicioso',
}) {
  const greedyFailed = valueLost > 0;
  const greedyRatio = dpValue > 0 ? Math.min(100, Math.round((greedyValue / dpValue) * 100)) : 100;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card PD */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Programação Dinâmica
            </span>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              Ótimo Global
            </span>
          </div>
          <div className="text-3xl font-extrabold text-emerald-950 mt-2 font-mono">
            {dpValue}{' '}
            <span className="text-sm font-sans font-semibold text-emerald-700">{unitLabel}</span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-emerald-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full w-full" />
          </div>
        </div>

        {/* Card Algoritmo Ambicioso */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider truncate">
              {greedyMethodLabel}
            </span>
            <span
              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                greedyFailed
                  ? 'bg-rose-100 text-rose-700 border-rose-200'
                  : 'bg-amber-100 text-amber-800 border-amber-200'
              }`}
            >
              {greedyFailed ? 'Subótimo' : 'Coincidiu'}
            </span>
          </div>
          <div className="text-3xl font-extrabold text-amber-950 mt-2 font-mono">
            {greedyValue}{' '}
            <span className="text-sm font-sans font-semibold text-amber-700">{unitLabel}</span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-amber-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-300"
              style={{ width: `${greedyRatio}%` }}
            />
          </div>
        </div>

        {/* Card Diferença / Ganho */}
        <div
          className={`rounded-xl p-4 border shadow-xs flex flex-col justify-between ${
            greedyFailed
              ? 'bg-indigo-50/70 border-indigo-200'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                greedyFailed ? 'text-indigo-700' : 'text-slate-600'
              }`}
            >
              Ganho da PD
            </span>
            {greedyFailed && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                Ambicioso Falhou
              </span>
            )}
          </div>

          <div
            className={`text-2xl font-extrabold mt-2 font-mono ${
              greedyFailed ? 'text-indigo-950' : 'text-slate-700'
            }`}
          >
            {greedyFailed ? (
              <>
                +{valueLost}{' '}
                <span className="text-sm font-sans font-semibold text-indigo-700">
                  {unitLabel} (+{gainPercentage}%)
                </span>
              </>
            ) : (
              <span className="text-lg font-sans font-bold text-slate-600">
                Empate neste cenário
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-500 mt-2 leading-snug">
            {greedyFailed
              ? `A escolha ambiciosa local deixou ${valueLost} ${unitLabel} na mesa.`
              : 'Neste conjunto de parâmetros, o algoritmo ambicioso atingiu o mesmo valor ótimo.'}
          </p>
        </div>
      </div>

      {/* Faixa de alerta didático quando o Algoritmo Ambicioso perde */}
      {greedyFailed && (
        <div className="flex items-start gap-2.5 px-4 py-2.5 rounded-lg bg-indigo-50 border border-indigo-200/80 text-xs text-indigo-900">
          <svg
            className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>
            <strong>Por que a PD venceu?</strong> O algoritmo ambicioso decide localmente sem reconsiderar
            escolhas anteriores. A Programação Dinâmica avalia os subproblemas sobrepostos e garante
            a combinação de maior valor global (<strong>+{gainPercentage}%</strong> sobre o algoritmo ambicioso).
          </span>
        </div>
      )}
    </div>
  );
}