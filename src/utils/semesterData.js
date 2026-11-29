/**
 * src/utils/semesterData.js
 * Catálogo de Disciplinas Reais da FCTE-UnB (SIGAA) e Presets de Teste
 * Responsável: Daniel de Oliveira Lira (@Daniellira540)
 */

// ==========================================
// 1. PRESETS: WEIGHTED INTERVAL SCHEDULING
// Formato esperado por solveWeightedIntervalScheduling(jobs):
//   { id, code, name, start: "HH:MM" | number, finish: "HH:MM" | number, weight: number }
// ==========================================
export const schedulePresets = {
  unbDefault: {
    label: 'Semestre FCTE-UnB (10 Disciplinas)',
    description: 'Grade completa das 08:00 às 18:00 com disciplinas da FCTE/UnB. O Algoritmo Ambicioso (EFT) fica preso em disciplinas curtas de menor peso (50 pts), enquanto a PD atinge 106 pts.',
    jobs: [
      { id: 'IE',   code: 'FGA0163', name: 'Introdução à Engenharia',               start: '08:00', finish: '09:30', weight: 6 },
      { id: 'PA',   code: 'FGA0124', name: 'Projeto de Algoritmos',                 start: '08:00', finish: '10:00', weight: 18 },
      { id: 'MDS',  code: 'FGA0312', name: 'Métodos de Desenvolvimento de Software', start: '09:30', finish: '11:30', weight: 8 },
      { id: 'PI2',  code: 'FGA0250', name: 'Projeto Integrador de Engenharia 2',    start: '10:00', finish: '12:30', weight: 28 },
      { id: 'FSO',  code: 'FGA0170', name: 'Fundamentos de Sistemas Operacionais',  start: '11:30', finish: '13:30', weight: 10 },
      { id: 'SBD1', code: 'FGA0137', name: 'Sistemas de Banco de Dados 1',          start: '12:30', finish: '14:30', weight: 20 },
      { id: 'REQ',  code: 'FGA0313', name: 'Requisitos de Software',                start: '13:30', finish: '15:30', weight: 12 },
      { id: 'ADS',  code: 'FGA0208', name: 'Arquitetura e Desenho de Software',     start: '14:30', finish: '16:30', weight: 24 },
      { id: 'CMP1', code: 'FGA0003', name: 'Compiladores 1',                        start: '15:30', finish: '17:30', weight: 14 },
      { id: 'FRC',  code: 'FGA0211', name: 'Fundamentos de Redes de Computadores',  start: '16:30', finish: '18:00', weight: 16 },
    ],
  },
  greedyTrap: {
    label: 'Caso Extremo — Conflito de Alta Prioridade',
    description: 'Cenário extremo em que uma disciplina curta de peso 1 bloqueia uma disciplina obrigatória de peso 999, evidenciando a falha da escolha ambiciosa local.',
    jobs: [
      { id: 'PED1', code: 'FGA0071', name: 'Prática de Eletrônica Digital 1',  start: '08:00', finish: '10:00', weight: 1 },
      { id: 'TCC1', code: 'FGA0009', name: 'Trabalho de Conclusão de Curso 1', start: '08:00', finish: '16:00', weight: 999 },
    ],
  },
};

// ==========================================
// 2. PRESETS: MOCHILA 0-1 (KNAPSACK)
// Formato esperado por solveKnapsack01(items, capacityW):
//   { id, code, name, weight: number (inteiro > 0), value: number }
// ==========================================
export const knapsackPresets = {
  unbSemester: {
    label: 'Semestre FCTE-UnB — Dilema do Estágio (7 Disciplinas, W = 16)',
    description: 'Créditos reais do currículo de Engenharia de Software (1 créd. = 15h). O Algoritmo Ambicioso prioriza Estágio Supervisionado (razão 5.07) e soma 73; a PD combina PA + PI2 + TCC2 e atinge 80.',
    defaultCapacity: 16,
    maxCapacity: 24,
    weightUnit: 'créd.',
    weightLabel: 'Créd. (w)',
    items: [
      { id: 'PED1', code: 'FGA0071', name: 'Prática de Eletrônica Digital 1',    weight: 2,  value: 2 },
      { id: 'REQ',  code: 'FGA0313', name: 'Requisitos de Software',             weight: 4,  value: 16 },
      { id: 'ADS',  code: 'FGA0208', name: 'Arquitetura e Desenho de Software',  weight: 4,  value: 19 },
      { id: 'PA',   code: 'FGA0124', name: 'Projeto de Algoritmos',              weight: 4,  value: 20 },
      { id: 'PI2',  code: 'FGA0250', name: 'Projeto Integrador de Engenharia 2', weight: 6,  value: 30 },
      { id: 'TCC2', code: 'FGA0011', name: 'Trabalho de Conclusão de Curso 2',   weight: 6,  value: 30 },
      { id: 'EST',  code: 'FGA0021', name: 'Estágio Supervisionado',             weight: 14, value: 71 },
    ],
  },
  compactSemester: {
    label: 'Semestre Compacto FCTE-UnB (5 Disciplinas, W = 12)',
    description: 'Planejamento com limite de 12 créditos (1 créd. = 15h). O Algoritmo Ambicioso escolhe PI2 pela maior razão (5.17) e soma 55; a PD combina FSO + CMP1 + SBD2 e atinge 60.',
    defaultCapacity: 12,
    maxCapacity: 20,
    weightUnit: 'créd.',
    weightLabel: 'Créd. (w)',
    items: [
      { id: 'IE',   code: 'FGA0163', name: 'Introdução à Engenharia',              weight: 2, value: 4 },
      { id: 'FSO',  code: 'FGA0170', name: 'Fundamentos de Sistemas Operacionais', weight: 4, value: 20 },
      { id: 'CMP1', code: 'FGA0003', name: 'Compiladores 1',                       weight: 4, value: 20 },
      { id: 'SBD2', code: 'FGA0060', name: 'Sistemas de Banco de Dados 2',         weight: 4, value: 20 },
      { id: 'PI2',  code: 'FGA0250', name: 'Projeto Integrador de Engenharia 2',   weight: 6, value: 31 },
    ],
  },
};
