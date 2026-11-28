/**
 * src/utils/semesterData.js
 * Catálogo de Disciplinas/Atividades da FGA-UnB e Presets de Teste
 * Responsável: Daniel de Oliveira Lira (@Daniellira540)
 */

// ==========================================
// 1. PRESETS: WEIGHTED INTERVAL SCHEDULING
// Formato esperado por solveWeightedIntervalScheduling(jobs):
//   { id, code, name, start: "HH:MM" | number, finish: "HH:MM" | number, weight: number }
// ==========================================
export const schedulePresets = {
  unbDefault: {
    label: 'Semestre FGA-UnB (10 Disciplinas)',
    description: 'Grade completa de 08:00 às 18:00. O Algoritmo Ambicioso (EFT) fica preso em matérias curtas de baixo peso (50 pts), enquanto a PD atinge 106 pts.',
    jobs: [
      { id: 'SEM',  code: 'FGA-000101', name: 'Seminários em Engenharia',              start: '08:00', finish: '09:30', weight: 6 },
      { id: 'PAA',  code: 'CIC-117536', name: 'Projeto e Análise de Algoritmos',       start: '08:00', finish: '10:00', weight: 18 },
      { id: 'MDS',  code: 'FGA-193640', name: 'Métodos de Desenvolvimento de Software', start: '09:30', finish: '11:30', weight: 8 },
      { id: 'PI2',  code: 'FGA-208698', name: 'Projeto Integrador de Engenharia 2',    start: '10:00', finish: '12:30', weight: 28 },
      { id: 'FSO',  code: 'FGA-201286', name: 'Fundamentos de Sistemas Operacionais',  start: '11:30', finish: '13:30', weight: 10 },
      { id: 'SBD1', code: 'FGA-193631', name: 'Sistemas de Banco de Dados 1',          start: '12:30', finish: '14:30', weight: 20 },
      { id: 'REQ',  code: 'FGA-201308', name: 'Requisitos de Software',                start: '13:30', finish: '15:30', weight: 12 },
      { id: 'ADS',  code: 'FGA-203882', name: 'Arquitetura e Desenho de Software',     start: '14:30', finish: '16:30', weight: 24 },
      { id: 'CMP1', code: 'FGA-101095', name: 'Compiladores 1',                        start: '15:30', finish: '17:30', weight: 14 },
      { id: 'FRC',  code: 'FGA-203912', name: 'Fundamentos de Redes de Computadores',  start: '16:30', finish: '18:00', weight: 16 },
    ],
  },
  greedyTrap: {
    label: 'Armadilha do Algoritmo Ambicioso (Slide 7)',
    description: 'Mostra o Algoritmo Ambicioso (Módulo 2) escolhendo peso 1 e perdendo peso 999.',
    jobs: [
      { id: 'OPT1', code: 'FGA-000001', name: 'Optativa Curta (Baixa Prioridade)', start: '08:00', finish: '10:00', weight: 1 },
      { id: 'TCC1', code: 'FGA-208700', name: 'TCC 1 / Projeto Obrigatório',       start: '08:00', finish: '16:00', weight: 999 },
    ],
  },
};

// ==========================================
// 2. PRESETS: MOCHILA 0-1 (KNAPSACK)
// Formato esperado por solveKnapsack01(items, capacityW):
//   { id, code, name, weight: number (inteiro > 0), value: number }
// ==========================================
export const knapsackPresets = {
  classicSlide: {
    label: 'Caso Clássico (Slides 24–29, W = 11)',
    description: 'Algoritmo Ambicioso por razão v/w faz 35 ({5, 2, 1}); PD ótima faz 40 ({3, 4}).',
    defaultCapacity: 11,
    maxCapacity: 20,
    items: [
      { id: 'it1', code: 'ATIV-01',    name: 'Monitoria Voluntária',               weight: 1, value: 1 },
      { id: 'it2', code: 'FGA-193631', name: 'Tópicos Especiais (2 créd.)',        weight: 2, value: 6 },
      { id: 'it3', code: 'FGA-201286', name: 'Sistemas Operacionais (5 créd.)',    weight: 5, value: 18 },
      { id: 'it4', code: 'CIC-117536', name: 'Projeto de Algoritmos (6 créd.)',    weight: 6, value: 22 },
      { id: 'it5', code: 'FGA-208698', name: 'Projeto Integrador + Lab (7 créd.)', weight: 7, value: 28 },
    ],
  },
  unbSemester: {
    label: 'Semestre FGA-UnB (7 Atividades, W = 16)',
    description: 'Algoritmo Ambicioso prioriza PI2 (razão 5.11) e soma 70; PD combina PAA + ADS e atinge 80.',
    defaultCapacity: 16,
    maxCapacity: 24,
    items: [
      { id: 'MON',  code: 'EXT-001',    name: 'Monitoria Voluntária',              weight: 1, value: 2 },
      { id: 'REQ',  code: 'FGA-201308', name: 'Requisitos de Software',            weight: 2, value: 6 },
      { id: 'FSO',  code: 'FGA-201286', name: 'Fundamentos de Sist. Operacionais', weight: 4, value: 15 },
      { id: 'SBD1', code: 'FGA-193631', name: 'Sistemas de Banco de Dados 1',      weight: 4, value: 16 },
      { id: 'ADS',  code: 'FGA-203882', name: 'Arquitetura e Desenho de Software', weight: 8, value: 40 },
      { id: 'PAA',  code: 'CIC-117536', name: 'Projeto e Análise de Algoritmos',   weight: 8, value: 40 },
      { id: 'PI2',  code: 'FGA-208698', name: 'Projeto Integrador de Eng. 2',      weight: 9, value: 46 },
    ],
  },
};