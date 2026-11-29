// test-algorithms.js
// Suite de validação formal — Programação Dinâmica (UnB Grade Planner Pro)
import {
  solveWeightedIntervalScheduling,
  solveKnapsack01,
  toMinutes,
  toTimeString,
} from './src/utils/dynamicProgramming.js';
import { schedulePresets, knapsackPresets } from './src/utils/semesterData.js';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`\x1b[32m✔ PASS:\x1b[0m ${testName}`);
    passed += 1;
  } else {
    console.error(`\x1b[31m✖ FAIL:\x1b[0m ${testName}`);
    failed += 1;
  }
}

console.log('\n=================================================');
console.log('1. TESTES: WEIGHTED INTERVAL SCHEDULING');
console.log('=================================================');

// Teste 1: Caso extremo de conflito de alta prioridade (1 vs 999)
const greedyTrapJobs = [
  { id: 'a', name: 'Disciplina Curta', start: 0, finish: 3, weight: 1 },
  { id: 'b', name: 'Disciplina Prioritária', start: 0, finish: 10, weight: 999 },
];
const trapResult = solveWeightedIntervalScheduling(greedyTrapJobs);
assert(trapResult.optimalValue === 999, 'Conflito extremo: PD seleciona valor ótimo 999 em vez da armadilha ambiciosa');
assert(trapResult.selectedJobIds.length === 1 && trapResult.selectedJobIds[0] === 'b', 'Conflito extremo: Reconstrução seleciona exatamente o job b');
assert(trapResult.greedyComparison.totalValue === 1, 'Conflito extremo: Algoritmo Ambicioso (EFT) obtém apenas 1');
assert(trapResult.greedyComparison.valueLost === 998, 'Conflito extremo: Perda do Algoritmo Ambicioso calculada corretamente (998)');

// Teste 2: Exemplo com 8 intervalos sobrepostos (verificação de p(j) via busca binária)
const eightIntervalJobs = [
  { id: 'j3', name: 'Intervalo 3', start: 0, finish: 6, weight: 6 },
  { id: 'j1', name: 'Intervalo 1', start: 1, finish: 4, weight: 3 },
  { id: 'j2', name: 'Intervalo 2', start: 3, finish: 5, weight: 4 },
  { id: 'j4', name: 'Intervalo 4', start: 4, finish: 7, weight: 5 },
  { id: 'j5', name: 'Intervalo 5', start: 3, finish: 8, weight: 7 },
  { id: 'j6', name: 'Intervalo 6', start: 5, finish: 9, weight: 8 },
  { id: 'j7', name: 'Intervalo 7', start: 6, finish: 10, weight: 6 },
  { id: 'j8', name: 'Intervalo 8', start: 8, finish: 11, weight: 4 },
];
const eightIntervalResult = solveWeightedIntervalScheduling(eightIntervalJobs);
assert(eightIntervalResult.predecessors[2] === 0, '8 intervalos: p(2) = 0 calculado corretamente via busca binária');
assert(eightIntervalResult.predecessors[7] === 3, '8 intervalos: p(7) = 3 calculado corretamente via busca binária');
assert(eightIntervalResult.predecessors[8] === 5, '8 intervalos: p(8) = 5 calculado corretamente via busca binária');
const sumSelectedEight = eightIntervalResult.selectedJobs.reduce((acc, j) => acc + j.weight, 0);
assert(sumSelectedEight === eightIntervalResult.optimalValue, '8 intervalos: Soma dos pesos reconstruídos confere com M[n]');

// Teste 3: Horários em formato "HH:MM" e intervalos adjacentes (f_i === s_j)
const unbAdjacentJobs = [
  { id: 'PA', name: 'Projeto de Algoritmos', start: '08:00', finish: '10:00', weight: 10 },
  { id: 'CMP1', name: 'Compiladores 1', start: '10:00', finish: '12:00', weight: 12 },
  { id: 'CONFLITO', name: 'Arquitetura e Desenho de Software', start: '09:00', finish: '11:00', weight: 15 },
];
const adjacentResult = solveWeightedIntervalScheduling(unbAdjacentJobs);
assert(toMinutes('08:00') === 480 && toTimeString(480) === '08:00', 'Utilitários toMinutes/toTimeString convertem corretamente');
assert(adjacentResult.optimalValue === 22, 'Intervalos adjacentes (10:00 -> 10:00) são compatíveis e superam disciplina conflitante');
assert(adjacentResult.selectedJobIds.join(',') === 'PA,CMP1', 'Reconstrução mantém ordem cronológica PA -> CMP1');

// Teste 4: Casos de borda do Weighted Interval Scheduling (vazio e unitário)
const emptySchedule = solveWeightedIntervalScheduling([]);
assert(emptySchedule.optimalValue === 0 && emptySchedule.selectedJobs.length === 0, 'Lista vazia retorna solução neutra sem erro');

const singleSchedule = solveWeightedIntervalScheduling([
  { id: 'S1', name: 'Única', start: '14:00', finish: '16:00', weight: 8 },
]);
assert(singleSchedule.optimalValue === 8 && singleSchedule.selectedJobIds[0] === 'S1', 'Lista unitária retorna exatamente o único intervalo');

console.log('\n=================================================');
console.log('2. TESTES: MOCHILA 0-1 / KNAPSACK');
console.log('=================================================');

// Teste 5: Cenário de referência (W = 11) onde a razão v/w falha
// Itens: {1:(w=1,v=1), 2:(w=2,v=6), 3:(w=5,v=18), 4:(w=6,v=22), 5:(w=7,v=28)}
// Algoritmo Ambicioso (v/w) escolhe {5, 2, 1} = 35 | PD ótima escolhe {3, 4} = 40
const benchmarkKnapsackItems = [
  { id: 'item1', name: 'Item 1', weight: 1, value: 1 },
  { id: 'item2', name: 'Item 2', weight: 2, value: 6 },
  { id: 'item3', name: 'Item 3', weight: 5, value: 18 },
  { id: 'item4', name: 'Item 4', weight: 6, value: 22 },
  { id: 'item5', name: 'Item 5', weight: 7, value: 28 },
];
const ksBenchmarkResult = solveKnapsack01(benchmarkKnapsackItems, 11);
assert(ksBenchmarkResult.optimalValue === 40, 'Referência W=11: Mochila 0-1 encontra valor ótimo M[5][11] = 40');
assert(ksBenchmarkResult.dpMatrix[5][11] === 40 && ksBenchmarkResult.dpMatrix[3][5] === 18, 'Referência W=11: Células intermediárias da matriz M[i][w] estão corretas');
assert(ksBenchmarkResult.selectedItemIds.join(',') === 'item3,item4', 'Referência W=11: Backtracking reconstrói exatamente {Item 3, Item 4}');
assert(ksBenchmarkResult.totalWeightUsed === 11 && ksBenchmarkResult.remainingCapacity === 0, 'Referência W=11: Peso utilizado = 11 (capacidade exata)');
assert(ksBenchmarkResult.greedyComparison.totalValue === 35, 'Referência W=11: Heurística ambiciosa (v/w) obtém apenas 35 ({5, 2, 1})');
assert(ksBenchmarkResult.greedyComparison.valueLost === 5, 'Referência W=11: Diferença de 5 pontos entre PD (40) e Algoritmo Ambicioso (35) comprovada');
assert(
  ksBenchmarkResult.backtrackPath[0].i === 5 &&
    ksBenchmarkResult.backtrackPath[0].w === 11 &&
    ksBenchmarkResult.backtrackPath[ksBenchmarkResult.backtrackPath.length - 1].action === 'base',
  'Backtracking registra o caminho completo de M[n][W] até a linha base i=0'
);

// Teste 6: Casos de borda da Mochila 0-1
const ksZeroW = solveKnapsack01(benchmarkKnapsackItems, 0);
assert(ksZeroW.optimalValue === 0 && ksZeroW.selectedItems.length === 0, 'Capacidade W = 0 retorna 0 itens e valor 0');

const ksEmpty = solveKnapsack01([], 20);
assert(ksEmpty.optimalValue === 0 && ksEmpty.selectedItems.length === 0, 'Lista de itens vazia retorna valor 0 com segurança');

const ksTooHeavy = solveKnapsack01(
  [
    { id: 'heavy1', name: 'Pesada 1', weight: 12, value: 50 },
    { id: 'heavy2', name: 'Pesada 2', weight: 15, value: 80 },
  ],
  10
);
assert(ksTooHeavy.optimalValue === 0 && ksTooHeavy.selectedItems.length === 0, 'Quando todos os itens excedem W, nenhum item é escolhido');

console.log('\n=================================================');
console.log('3. TESTES: PRESETS REAIS FCTE-UnB (semesterData.js)');
console.log('=================================================');

// Teste 7: Preset Semestre FCTE-UnB (10 Disciplinas) no Weighted Interval Scheduling
const unbScheduleResult = solveWeightedIntervalScheduling(schedulePresets.unbDefault.jobs);
assert(unbScheduleResult.optimalValue === 106, 'Preset unbDefault: PD atinge 106 pts na grade FCTE-UnB');
assert(
  unbScheduleResult.selectedJobIds.join(',') === 'PA,PI2,SBD1,ADS,FRC',
  'Preset unbDefault: PD seleciona PA, PI2, SBD1, ADS e FRC'
);
assert(unbScheduleResult.greedyComparison.totalValue === 50, 'Preset unbDefault: Algoritmo Ambicioso (EFT) soma apenas 50 pts');
assert(
  unbScheduleResult.greedyComparison.valueLost === 56 &&
    unbScheduleResult.greedyComparison.gainPercentage === 112,
  'Preset unbDefault: Perda de 56 pts (+112% de ganho da PD) validada'
);

// Teste 8: Preset Caso Extremo no semesterData.js
const unbTrapResult = solveWeightedIntervalScheduling(schedulePresets.greedyTrap.jobs);
assert(unbTrapResult.optimalValue === 999, 'Preset greedyTrap: PD seleciona 999 pts (TCC1)');
assert(unbTrapResult.selectedJobIds[0] === 'TCC1', 'Preset greedyTrap: Reconstrução retorna TCC1');
assert(unbTrapResult.greedyComparison.totalValue === 1, 'Preset greedyTrap: Algoritmo Ambicioso seleciona apenas 1 pt (PED1)');
assert(unbTrapResult.greedyComparison.selectedJobIds[0] === 'PED1', 'Preset greedyTrap: Ambicioso escolhe PED1');

// Teste 9: Preset Semestre FCTE-UnB — Dilema do Estágio (7 Disciplinas, W = 16) na Mochila 0-1
const unbSemesterKsResult = solveKnapsack01(
  knapsackPresets.unbSemester.items,
  knapsackPresets.unbSemester.defaultCapacity
);
assert(unbSemesterKsResult.optimalValue === 80, 'Preset unbSemester (W=16): PD atinge 80 de valor');
assert(
  unbSemesterKsResult.selectedItemIds.join(',') === 'PA,PI2,TCC2',
  'Preset unbSemester: PD combina PA + PI2 + TCC2 utilizando exatamente 16 créditos'
);
assert(unbSemesterKsResult.totalWeightUsed === 16, 'Preset unbSemester: Peso total usado = 16 créditos');
assert(unbSemesterKsResult.greedyComparison.totalValue === 73, 'Preset unbSemester: Algoritmo Ambicioso (v/w) soma apenas 73');
assert(
  unbSemesterKsResult.greedyComparison.selectedItemIds.join(',') === 'EST,PED1',
  'Preset unbSemester: Ambicioso escolhe Estágio (14) + PED1 (2)'
);
assert(unbSemesterKsResult.greedyComparison.valueLost === 7, 'Preset unbSemester: Diferença de 7 pontos entre PD (80) e Ambicioso (73)');

// Teste 10: Preset Semestre Compacto FCTE-UnB (5 Disciplinas, W = 12) na Mochila 0-1
const compactKsResult = solveKnapsack01(
  knapsackPresets.compactSemester.items,
  knapsackPresets.compactSemester.defaultCapacity
);
assert(compactKsResult.optimalValue === 60, 'Preset compactSemester (W=12): PD atinge 60 de valor');
assert(
  compactKsResult.selectedItemIds.join(',') === 'FSO,CMP1,SBD2',
  'Preset compactSemester: Backtracking seleciona FSO, CMP1 e SBD2'
);
assert(compactKsResult.totalWeightUsed === 12, 'Preset compactSemester: Peso total usado = 12 créditos');
assert(compactKsResult.greedyComparison.totalValue === 55, 'Preset compactSemester: Algoritmo Ambicioso (v/w) soma 55');
assert(
  compactKsResult.greedyComparison.selectedItemIds.join(',') === 'PI2,FSO,IE',
  'Preset compactSemester: Ambicioso escolhe PI2 (6) + FSO (4) + IE (2)'
);
assert(compactKsResult.greedyComparison.valueLost === 5, 'Preset compactSemester: Diferença de 5 pontos entre PD (60) e Ambicioso (55)');

console.log('\n-------------------------------------------------');
console.log(`Resumo dos Testes: ${passed} passaram | ${failed} falharam\n`);

if (failed > 0) {
  process.exit(1);
}
