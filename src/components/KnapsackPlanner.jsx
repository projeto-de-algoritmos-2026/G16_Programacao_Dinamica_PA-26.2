import React, { useMemo, useState } from 'react';
import { knapsackPresets } from '../utils/semesterData';
import { solveKnapsack01 } from '../utils/dynamicProgramming';
import ComparisonBanner from './ComparisonBanner';

const buildInitialItems = (presetKey) =>
  knapsackPresets[presetKey].items.map((item) => ({
    ...item,
    enabled: true,
  }));

export default function KnapsackPlanner() {
  const [presetKey, setPresetKey] = useState('unbSemester');
  const [capacityW, setCapacityW] = useState(knapsackPresets.unbSemester.defaultCapacity);
  const [items, setItems] = useState(() => buildInitialItems('unbSemester'));

  const currentPreset = knapsackPresets[presetKey];
  const weightUnit = currentPreset.weightUnit ?? 'créd.';
  const weightLabel = currentPreset.weightLabel ?? 'Créd. (w)';

  const handlePresetChange = (nextKey) => {
    const nextPreset = knapsackPresets[nextKey];
    setPresetKey(nextKey);
    setCapacityW(nextPreset.defaultCapacity);
    setItems(buildInitialItems(nextKey));
  };

  const handleReset = () => {
    setCapacityW(currentPreset.defaultCapacity);
    setItems(buildInitialItems(presetKey));
  };

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const updateItemField = (id, field, rawValue) => {
    const parsed = Math.floor(Number(rawValue) || 0);
    const safeValue = field === 'weight' ? Math.max(1, Math.min(24, parsed)) : Math.max(0, parsed);
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: safeValue } : item))
    );
  };

  const activeItems = useMemo(() => items.filter((item) => item.enabled), [items]);

  const analysis = useMemo(() => {
    return solveKnapsack01(activeItems, capacityW);
  }, [activeItems, capacityW]);

  const dpSet = useMemo(() => new Set(analysis.selectedItemIds), [analysis.selectedItemIds]);
  const greedySet = useMemo(
    () => new Set(analysis.greedyComparison.selectedItemIds),
    [analysis.greedyComparison.selectedItemIds]
  );

  // Mapa rápido "i-w" -> passo do backtracking para iluminar a Matriz DP
  const backtrackMap = useMemo(() => {
    const map = new Map();
    analysis.backtrackPath.forEach((step) => {
      map.set(`${step.i}-${step.w}`, step);
    });
    return map;
  }, [analysis.backtrackPath]);

  const capacityCols = useMemo(
    () => Array.from({ length: analysis.capacityW + 1 }, (_, w) => w),
    [analysis.capacityW]
  );

  return (
    <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Cabeçalho */}
      <div className="bg-slate-50 border-b border-slate-200 p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Alocação Ótima de Créditos (Mochila 0-1 / Knapsack)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {currentPreset.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <select
            value={presetKey}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg p-2.5 font-medium flex-1 lg:flex-none cursor-pointer"
          >
            {Object.entries(knapsackPresets).map(([key, preset]) => (
              <option key={key} value={key}>
                {preset.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Resetar
          </button>

          <div className="flex items-center gap-3 bg-white px-3.5 py-2 rounded-lg border border-slate-300">
            <label htmlFor="capacity-slider" className="text-xs font-bold uppercase text-slate-500">
              Capacidade W:
            </label>
            <input
              id="capacity-slider"
              type="range"
              min={0}
              max={currentPreset.maxCapacity}
              value={capacityW}
              onChange={(e) => setCapacityW(Number(e.target.value))}
              className="w-24 sm:w-32 accent-emerald-600 cursor-pointer"
            />
            <span className="font-mono font-bold text-slate-900 w-7 text-right">{capacityW}</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Banner Comparativo */}
        <ComparisonBanner
          dpValue={analysis.optimalValue}
          greedyValue={analysis.greedyComparison.totalValue}
          valueLost={analysis.greedyComparison.valueLost}
          gainPercentage={analysis.greedyComparison.gainPercentage}
          unitLabel="valor"
          greedyMethodLabel="Algoritmo Ambicioso (Razão vᵢ / wᵢ)"
        />

        {/* Comparativo Lado a Lado: PD vs Algoritmo Ambicioso */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Coluna PD */}
          <div className="border border-emerald-200 bg-emerald-50/30 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  Seleção PD (Ótimo Global)
                </h3>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  {analysis.totalWeightUsed} / {capacityW} {weightUnit} · {analysis.optimalValue} valor
                </span>
              </div>

              {analysis.selectedItems.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4 text-center">
                  Nenhum item cabe na capacidade atual.
                </p>
              ) : (
                <div className="space-y-2">
                  {analysis.selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-emerald-100 rounded-lg px-3 py-2 flex items-center justify-between text-xs shadow-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-mono font-bold text-slate-400 mr-1.5">
                          #{item.itemIndex}
                        </span>
                        <span className="font-bold text-slate-800">{item.name}</span>
                      </div>
                      <div className="font-mono shrink-0 flex items-center gap-2">
                        <span className="text-slate-500">w={item.weight}</span>
                        <span className="font-bold text-emerald-700">v={item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-emerald-200/70">
              <div className="flex justify-between text-[11px] font-medium text-emerald-800 mb-1">
                <span>Uso da capacidade</span>
                <span>
                  {capacityW > 0 ? Math.round((analysis.totalWeightUsed / capacityW) * 100) : 0}%
                </span>
              </div>
              <div className="w-full h-2 bg-emerald-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${capacityW > 0 ? Math.min(100, (analysis.totalWeightUsed / capacityW) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Coluna Algoritmo Ambicioso */}
          <div className="border border-amber-200 bg-amber-50/30 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-amber-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  Seleção Ambiciosa (Maior vᵢ / wᵢ)
                </h3>
                <span className="text-xs font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                  {analysis.greedyComparison.totalWeightUsed} / {capacityW} {weightUnit} ·{' '}
                  {analysis.greedyComparison.totalValue} valor
                </span>
              </div>

              {analysis.greedyComparison.selectedItems.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4 text-center">
                  Nenhum item selecionado pelo algoritmo ambicioso.
                </p>
              ) : (
                <div className="space-y-2">
                  {analysis.greedyComparison.selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-amber-100 rounded-lg px-3 py-2 flex items-center justify-between text-xs shadow-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-mono font-bold text-slate-400 mr-1.5">
                          #{item.itemIndex}
                        </span>
                        <span className="font-bold text-slate-800">{item.name}</span>
                      </div>
                      <div className="font-mono shrink-0 flex items-center gap-2">
                        <span className="text-slate-400 text-[11px]">({item.ratio}/{weightUnit})</span>
                        <span className="text-slate-500">w={item.weight}</span>
                        <span className="font-bold text-amber-700">v={item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-amber-200/70">
              <div className="flex justify-between text-[11px] font-medium text-amber-900 mb-1">
                <span>Uso da capacidade</span>
                <span>
                  {capacityW > 0
                    ? Math.round((analysis.greedyComparison.totalWeightUsed / capacityW) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="w-full h-2 bg-amber-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      capacityW > 0
                        ? Math.min(100, (analysis.greedyComparison.totalWeightUsed / capacityW) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Matriz DP Visual M[i, w] com Backtracking Iluminado */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-900 text-slate-100 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">
                Matriz DP M[i, w] — Complexidade Θ(n · W) = Θ({analysis.items.length} · {analysis.capacityW})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Caminho de reconstrução (backtracking) destacado a partir de M[{analysis.items.length}, {analysis.capacityW}].
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Pegou (take)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-sky-500 inline-block" /> Pulou (skip)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-500 inline-block" /> Caso Base
              </span>
            </div>
          </div>

          <div className="overflow-x-auto bg-white">
            <table className="w-full text-xs font-mono border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                  <th className="px-3 py-2 text-left sticky left-0 bg-slate-100 z-10 border-r border-slate-200 min-w-[160px]">
                    Item i (wᵢ, vᵢ) \ w
                  </th>
                  {capacityCols.map((w) => (
                    <th key={w} className="px-2 py-2 text-center min-w-[38px]">
                      {w}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analysis.dpMatrix.map((row, i) => {
                  const item = i > 0 ? analysis.items[i - 1] : null;
                  return (
                    <tr key={i} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 text-left sticky left-0 bg-white z-10 border-r border-slate-200 font-sans">
                        {i === 0 ? (
                          <span className="text-slate-400 font-mono text-[11px]">i=0 (Base ∅)</span>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-700 truncate max-w-[110px]" title={item.name}>
                              {i}. {item.id}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">
                              ({item.weight},{item.value})
                            </span>
                          </div>
                        )}
                      </td>

                      {row.map((cellVal, w) => {
                        const step = backtrackMap.get(`${i}-${w}`);
                        let cellClass = 'text-slate-600';
                        let title = `M[${i}, ${w}] = ${cellVal}`;

                        if (step) {
                          if (step.action === 'take') {
                            cellClass =
                              'bg-emerald-500 text-white font-extrabold ring-2 ring-inset ring-emerald-700';
                            title = `M[${i}, ${w}] = ${cellVal} — PEGOU ${step.itemName} → M[${step.nextI}, ${step.nextW}]`;
                          } else if (step.action === 'skip') {
                            cellClass =
                              'bg-sky-500 text-white font-extrabold ring-2 ring-inset ring-sky-700';
                            title = `M[${i}, ${w}] = ${cellVal} — PULOU ${step.itemName} → M[${step.nextI}, ${step.nextW}]`;
                          } else {
                            cellClass =
                              'bg-slate-600 text-white font-extrabold ring-2 ring-inset ring-slate-800';
                            title = `M[${i}, ${w}] = ${cellVal} — FIM DO BACKTRACKING`;
                          }
                        }

                        return (
                          <td
                            key={w}
                            title={title}
                            className={`px-2 py-2 text-center border-r border-slate-100 last:border-r-0 transition-colors ${cellClass}`}
                          >
                            {cellVal}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Trilha textual do backtracking */}
          {analysis.backtrackPath.length > 0 && (
            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Passos do Backtracking (de M[{analysis.items.length}, {analysis.capacityW}] até a base):
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {analysis.backtrackPath.map((step, idx) => (
                  <div
                    key={`${step.i}-${step.w}-${idx}`}
                    className={`text-xs font-mono px-2.5 py-1 rounded-lg border ${
                      step.action === 'take'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                        : step.action === 'skip'
                          ? 'bg-sky-50 border-sky-300 text-sky-800'
                          : 'bg-slate-200 border-slate-300 text-slate-700'
                    }`}
                  >
                    M[{step.i},{step.w}]={step.cellValue}{' '}
                    {step.action === 'take'
                      ? `(take ${step.itemId})`
                      : step.action === 'skip'
                        ? `(skip ${step.itemId})`
                        : '(base)'}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Lista Interativa de Itens */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Itens / Disciplinas (Edite créditos, valor ou ative/desative)
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {activeItems.length} de {items.length} ativos
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((item) => {
              const inDp = item.enabled && dpSet.has(item.id);
              const inGreedy = item.enabled && greedySet.has(item.id);
              const ratio = item.weight > 0 ? (item.value / item.weight).toFixed(2) : '0.00';

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    !item.enabled
                      ? 'bg-slate-50 border-slate-200 opacity-55'
                      : inDp
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={() => toggleItem(item.id)}
                        className="mt-1 accent-emerald-600 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold font-mono text-slate-800">
                            {item.id}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            v/w = {ratio}
                          </span>
                          {inDp && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                              PD
                            </span>
                          )}
                          {inGreedy && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                              Ambicioso
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 truncate mt-0.5" title={item.name}>
                          {item.name}
                        </div>
                      </div>
                    </label>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{weightLabel}</span>
                        <input
                          type="number"
                          min={1}
                          max={24}
                          value={item.weight}
                          disabled={!item.enabled}
                          onChange={(e) => updateItemField(item.id, 'weight', e.target.value)}
                          className="w-14 px-2 py-1 text-xs font-mono font-bold text-right border border-slate-300 rounded-md bg-white text-slate-800 disabled:bg-slate-100"
                        />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Valor (v)</span>
                        <input
                          type="number"
                          min={0}
                          max={999}
                          value={item.value}
                          disabled={!item.enabled}
                          onChange={(e) => updateItemField(item.id, 'value', e.target.value)}
                          className="w-16 px-2 py-1 text-xs font-mono font-bold text-right border border-slate-300 rounded-md bg-white text-slate-800 disabled:bg-slate-100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}