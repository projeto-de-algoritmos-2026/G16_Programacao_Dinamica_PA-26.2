import React, { useState } from 'react';
import WeightedSchedule from './components/WeightedSchedule';
import KnapsackPlanner from './components/KnapsackPlanner';

const TABS = [
  {
    id: 'schedule',
    title: 'Grade Ponderada',
    subtitle: 'Weighted Interval · O(n log n)',
  },
  {
    id: 'knapsack',
    title: 'Mochila de Créditos',
    subtitle: 'Knapsack 0-1 · Θ(n · W)',
  },
];

function App() {
  const [activeTab, setActiveTab] = useState('schedule');

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      <div className="flex-1 p-4 md:p-8">
        <header className="max-w-6xl mx-auto mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-semibold text-slate-600 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            UnB / FCTE · Projeto de Algoritmos · Módulo 4 (Programação Dinâmica)
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            UnB Grade Planner Pro
          </h1>
          <p className="text-slate-600 mt-2 font-medium max-w-2xl mx-auto text-sm md:text-base">
            Comparação interativa entre Algoritmos Ambiciosos e Programação Dinâmica na otimização de
            horários ponderados e alocação de créditos.
          </p>

          <nav
            aria-label="Módulos de Programação Dinâmica"
            className="inline-grid grid-cols-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm mt-6 gap-1.5 w-full max-w-lg"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 rounded-lg text-left transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-sm font-bold leading-tight">{tab.title}</div>
                  <div
                    className={`text-[11px] font-mono mt-0.5 ${
                      isActive ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {tab.subtitle}
                  </div>
                </button>
              );
            })}
          </nav>
        </header>

        <main className="max-w-6xl mx-auto">
          {activeTab === 'schedule' ? <WeightedSchedule /> : <KnapsackPlanner />}
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white/70 py-4 px-6 mt-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            <strong>Dupla 16:</strong> Rodrigo Henrique Donato &amp; Daniel de Oliveira Lira
          </span>
          <span className="font-mono">
            Kleinberg &amp; Tardos — Cap. 6 (Seções 6.1 e 6.4)
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;