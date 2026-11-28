import React, { useMemo, useState } from 'react';
import { schedulePresets } from '../utils/semesterData';
import { solveWeightedIntervalScheduling, toMinutes, toTimeString } from '../utils/dynamicProgramming';
import ComparisonBanner from './ComparisonBanner';

const buildInitialJobs = (presetKey) =>
  schedulePresets[presetKey].jobs.map((job) => ({
    ...job,
    enabled: true,
  }));

export default function WeightedSchedule() {
  const [presetKey, setPresetKey] = useState('unbDefault');
  const [jobs, setJobs] = useState(() => buildInitialJobs('unbDefault'));
  const [showDpTable, setShowDpTable] = useState(false);

  const currentPreset = schedulePresets[presetKey];

  const handlePresetChange = (nextKey) => {
    setPresetKey(nextKey);
    setJobs(buildInitialJobs(nextKey));
  };

  const handleReset = () => {
    setJobs(buildInitialJobs(presetKey));
  };

  const toggleJob = (id) => {
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, enabled: !job.enabled } : job))
    );
  };

  const updateWeight = (id, nextWeight) => {
    const safeWeight = Math.max(0, Number(nextWeight) || 0);
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, weight: safeWeight } : job))
    );
  };

  const activeJobs = useMemo(() => jobs.filter((job) => job.enabled), [jobs]);

  const analysis = useMemo(() => {
    return solveWeightedIntervalScheduling(activeJobs);
  }, [activeJobs]);

  const dpSet = useMemo(() => new Set(analysis.selectedJobIds), [analysis.selectedJobIds]);
  const greedySet = useMemo(
    () => new Set(analysis.greedyComparison.selectedJobIds),
    [analysis.greedyComparison.selectedJobIds]
  );

  // Limites da linha do tempo para o Gantt
  const timeline = useMemo(() => {
    const source = analysis.sortedJobs.length > 0 ? analysis.sortedJobs : jobs;
    if (source.length === 0) return { min: 480, max: 1080, ticks: [] };

    const starts = source.map((j) => toMinutes(j.start));
    const finishes = source.map((j) => toMinutes(j.finish));
    const min = Math.floor(Math.min(...starts) / 60) * 60;
    const max = Math.ceil(Math.max(...finishes) / 60) * 60;
    const safeMax = max > min ? max : min + 60;

    const ticks = [];
    for (let m = min; m <= safeMax; m += 60) {
      ticks.push({
        minutes: m,
        label: toTimeString(m),
        percent: ((m - min) / (safeMax - min)) * 100,
      });
    }

    return { min, max: safeMax, ticks };
  }, [analysis.sortedJobs, jobs]);

  const maxWeightSlider = useMemo(() => {
    const highest = Math.max(...jobs.map((j) => Number(j.weight) || 0), 50);
    return highest > 100 ? Math.ceil(highest / 100) * 100 : 100;
  }, [jobs]);

  return (
    <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Cabeçalho */}
      <div className="bg-slate-50 border-b border-slate-200 p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Grade Horária Ponderada (Weighted Interval Scheduling)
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
            {Object.entries(schedulePresets).map(([key, preset]) => (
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

          <button
            type="button"
            onClick={() => setShowDpTable((prev) => !prev)}
            className={`px-3.5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
              showDpTable
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {showDpTable ? 'Ocultar Tabela DP' : 'Ver Tabela DP (M[j] e p(j))'}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Banner Comparativo */}
        <ComparisonBanner
          dpValue={analysis.optimalValue}
          greedyValue={analysis.greedyComparison.totalValue}
          valueLost={analysis.greedyComparison.valueLost}
          gainPercentage={analysis.greedyComparison.gainPercentage}
          unitLabel="pts"
          greedyMethodLabel="Algoritmo Ambicioso (Earliest Finish Time)"
        />

        {/* Diagrama de Gantt */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Linha do Tempo (Gantt) — Ordenada por Término (f₁ ≤ f₂ ≤ ... ≤ fₙ)
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> PD (Ótimo)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Ambicioso (EFT)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-600 ring-2 ring-amber-400 inline-block" /> Ambos
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200 inline-block" /> Não escolhida
              </span>
            </div>
          </div>

          <div className="p-4 overflow-x-auto">
            {analysis.sortedJobs.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-400">
                Ative pelo menos uma disciplina abaixo para visualizar o diagrama.
              </div>
            ) : (
              <div className="min-w-[640px]">
                {/* Eixo de horas */}
                <div className="flex items-center mb-3">
                  <div className="w-44 shrink-0 text-xs font-bold text-slate-400 uppercase">
                    Disciplina (j)
                  </div>
                  <div className="flex-1 relative h-6 border-b border-slate-200">
                    {timeline.ticks.map((tick) => (
                      <div
                        key={tick.minutes}
                        style={{ left: `${tick.percent}%` }}
                        className="absolute -translate-x-1/2 text-[11px] font-mono text-slate-400"
                      >
                        {tick.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Barras */}
                <div className="space-y-2.5">
                  {analysis.sortedJobs.map((job) => {
                    const inDp = dpSet.has(job.id);
                    const inGreedy = greedySet.has(job.id);
                    const leftPct =
                      ((job.startMinutes - timeline.min) / (timeline.max - timeline.min)) * 100;
                    const widthPct =
                      ((job.finishMinutes - job.startMinutes) / (timeline.max - timeline.min)) * 100;

                    let barStyle = 'bg-slate-200 text-slate-700 border-slate-300';
                    if (inDp && inGreedy) {
                      barStyle =
                        'bg-emerald-600 text-white border-emerald-700 ring-2 ring-amber-400 ring-offset-1';
                    } else if (inDp) {
                      barStyle = 'bg-emerald-500 text-white border-emerald-600 shadow-sm';
                    } else if (inGreedy) {
                      barStyle = 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm';
                    }

                    return (
                      <div key={job.id} className="flex items-center">
                        <div className="w-44 shrink-0 pr-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono font-bold text-slate-400">
                              #{job.dpIndex}
                            </span>
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {job.id}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              p({job.dpIndex})={job.pIndex}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate" title={job.name}>
                            {job.name}
                          </div>
                        </div>

                        <div className="flex-1 relative h-10 bg-slate-50 rounded-lg border border-slate-100">
                          {/* Linhas verticais de grade */}
                          {timeline.ticks.map((tick) => (
                            <div
                              key={tick.minutes}
                              style={{ left: `${tick.percent}%` }}
                              className="absolute top-0 bottom-0 w-px bg-slate-200/60"
                            />
                          ))}

                          {/* Barra da disciplina */}
                          <div
                            style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 4)}%` }}
                            title={`${job.name} (${job.start}–${job.finish}) | Peso: ${job.weight}`}
                            className={`absolute top-1.5 bottom-1.5 rounded-md border px-2 flex items-center justify-between text-xs font-bold transition-all duration-300 overflow-hidden ${barStyle}`}
                          >
                            <span className="truncate">
                              {job.id} ({job.weight} pts)
                            </span>
                            <span className="text-[10px] font-mono opacity-85 ml-1 hidden sm:inline">
                              {job.start}–{job.finish}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Seção Expansível: Tabela DP (M[j] e p(j)) + Backtracking */}
        {showDpTable && (
          <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900 text-slate-100">
            <div className="px-5 py-4 border-b border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">
                  Tabela de Programação Dinâmica — M[j] = max(vⱼ + M[p(j)], M[j−1])
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cálculo Bottom-Up em O(n) após ordenação e busca binária de p(j) em O(n log n).
                </p>
              </div>
              <span className="text-xs font-mono bg-slate-800 border border-slate-700 px-2.5 py-1 rounded text-emerald-300">
                M[0] = 0 | M[{analysis.sortedJobs.length}] = {analysis.optimalValue}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left font-mono">
                <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700">
                  <tr>
                    <th className="px-4 py-2.5">j</th>
                    <th className="px-4 py-2.5">Disciplina</th>
                    <th className="px-4 py-2.5">Horário</th>
                    <th className="px-4 py-2.5 text-right">Peso (vⱼ)</th>
                    <th className="px-4 py-2.5 text-center">p(j)</th>
                    <th className="px-4 py-2.5 text-right">Incluir (vⱼ + M[p(j)])</th>
                    <th className="px-4 py-2.5 text-right">Excluir (M[j−1])</th>
                    <th className="px-4 py-2.5 text-right text-emerald-400">M[j]</th>
                    <th className="px-4 py-2.5 text-center">Decisão</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {analysis.decisionTrace.map((row) => {
                    const isSelectedFinal = dpSet.has(row.jobId);
                    return (
                      <tr
                        key={row.j}
                        className={isSelectedFinal ? 'bg-emerald-950/40' : 'hover:bg-slate-800/40'}
                      >
                        <td className="px-4 py-2.5 font-bold text-slate-300">{row.j}</td>
                        <td className="px-4 py-2.5 font-sans">
                          <span className="font-bold text-white">{row.jobId}</span>
                          <span className="text-slate-400 ml-1.5 hidden md:inline">
                            {row.jobName}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-300">
                          {row.start}–{row.finish}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-200">{row.weight}</td>
                        <td className="px-4 py-2.5 text-center text-sky-300 font-bold">
                          {row.pIndex}
                        </td>
                        <td
                          className={`px-4 py-2.5 text-right ${
                            row.chosen === 'include' ? 'text-emerald-300 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {row.includeValue}
                        </td>
                        <td
                          className={`px-4 py-2.5 text-right ${
                            row.chosen === 'exclude' ? 'text-amber-300 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {row.excludeValue}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-emerald-400">
                          {row.optimalUpToJ}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              row.chosen === 'include'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-slate-700 text-slate-300'
                            }`}
                          >
                            {row.chosen === 'include' ? 'Incluir' : 'Excluir'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Rastreio do Backtracking (Find-Solution) */}
            {analysis.backtrackSteps.length > 0 && (
              <div className="p-4 bg-slate-950/60 border-t border-slate-800">
                <div className="text-xs font-bold text-sky-300 uppercase tracking-wider mb-2.5">
                  Reconstrução da Solução Ótima (Find-Solution de j = {analysis.sortedJobs.length} até 0):
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {analysis.backtrackSteps.map((step, idx) => (
                    <div
                      key={`${step.j}-${idx}`}
                      className={`text-xs font-mono px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                        step.action === 'include'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      <span className="font-bold">j={step.j}</span>
                      <span>({step.jobId})</span>
                      <span>→</span>
                      <span className="font-bold uppercase">
                        {step.action === 'include' ? `pega (+${step.weight})` : 'pula'}
                      </span>
                      <span className="text-slate-500">→ j={step.nextJ}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Controles Interativos das Disciplinas */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Disciplinas Disponíveis (Edite pesos ou ative/desative em tempo real)
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {activeJobs.length} de {jobs.length} ativas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {jobs.map((job) => {
              const inDp = job.enabled && dpSet.has(job.id);
              const inGreedy = job.enabled && greedySet.has(job.id);

              return (
                <div
                  key={job.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    !job.enabled
                      ? 'bg-slate-50 border-slate-200 opacity-55'
                      : inDp
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={job.enabled}
                        onChange={() => toggleJob(job.id)}
                        className="mt-1 accent-emerald-600 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold font-mono text-slate-800">
                            {job.id}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {job.start}–{job.finish}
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
                        <div className="text-xs text-slate-600 truncate mt-0.5" title={job.name}>
                          {job.name}
                        </div>
                      </div>
                    </label>

                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="range"
                        min={0}
                        max={maxWeightSlider}
                        value={job.weight}
                        disabled={!job.enabled}
                        onChange={(e) => updateWeight(job.id, e.target.value)}
                        className="w-20 accent-emerald-600 cursor-pointer disabled:cursor-not-allowed"
                      />
                      <input
                        type="number"
                        min={0}
                        max={9999}
                        value={job.weight}
                        disabled={!job.enabled}
                        onChange={(e) => updateWeight(job.id, e.target.value)}
                        className="w-16 px-2 py-1 text-xs font-mono font-bold text-right border border-slate-300 rounded-md bg-white text-slate-800 disabled:bg-slate-100"
                      />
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