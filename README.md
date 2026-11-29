# 🎓 UnB Grade Planner Pro — Programação Dinâmica (Dynamic Programming)

**Disciplina:** Projeto de Algoritmos  
**Módulo:** 4 - Programação Dinâmica (*Dynamic Programming*)  
**Professor:** Maurício Serrano  

Aplicação web interativa desenvolvida em **React + Vite** para auxiliar estudantes da Universidade de Brasília (UnB — FCTE) na montagem ótima de sua grade semestral. O projeto contrasta estratégias baseadas em **Algoritmos Ambiciosos** (*Greedy*) com **Programação Dinâmica**, demonstrando na prática como a escolha local falha diante de prioridades e capacidades heterogêneas e resolvendo dois problemas clássicos de otimização: **Weighted Interval Scheduling** (`O(n log n)`) e **Mochila 0-1 / Knapsack** (`Θ(n · W)`).

---

## 👥 Dupla 16

| Foto | Matrícula | Integrante | Responsabilidade Principal |
| :---: | :---: | :--- | :--- |
| <img src="https://github.com/Fofodoido.png" width="48" height="48" style="border-radius: 50%" alt="Rodrigo Henrique"/><br>[Rodrigo Donato](https://github.com/Fofodoido) | `241012374` | Rodrigo Henrique Donato de Souza | **Membro B:** Setup do projeto, núcleo algorítmico puro (`src/utils/dynamicProgramming.js`), ordenação manual, busca binária de `p(j)`, recorrências bottom-up, reconstrução (*backtracking*), comparativos com Algoritmo Ambicioso e suite de testes automatizados (`test-algorithms.js`). |
| <img src="https://github.com/Daniellira540.png" width="48" height="48" style="border-radius: 50%" alt="Daniel de Oliveira"/><br>[Daniel Lira](https://github.com/Daniellira540) | `241025505` | Daniel de Oliveira Lira | **Membro A:** Modelagem do catálogo semestral real da FCTE/UnB (`src/utils/semesterData.js`), diagrama de Gantt ponderado, inspetor da tabela `M[j] / p(j)`, matriz visual interativa `M[i, w]` com destaque de *backtracking* e interface reativa em Tailwind CSS v4. |

---

## 🎥 Apresentação em Vídeo

> 🔗 **Link do Vídeo:** [Clique aqui para assistir à apresentação no YouTube](COLE_O_LINK_DO_SEU_VIDEO_AQUI)

* **Duração:** ~4 a 5 minutos (100% na aplicação em execução, sem exibição de código-fonte)
* **Tópicos abordados:**
  1. Contextualização do problema de montagem de grade na FCTE-UnB e por que a estratégia ambiciosa deixa de ser ótima quando há pesos e limites de créditos.
  2. Demonstração prática da Grade Horária Ponderada (*Weighted Interval Scheduling*) com cenários que evidenciam a falha do Algoritmo Ambicioso (EFT).
  3. Análise visual da tabela `M[j]`, do vetor `p(j)` e da reconstrução ótima (`Find-Solution`) diretamente na interface.
  4. Demonstração da Mochila 0-1 (*Knapsack*) com ajuste dinâmico de créditos `W`, comparação contra a heurística ambiciosa `vᵢ / wᵢ` e inspeção visual da matriz `M[i, w]` iluminando o *backtracking*.

---

## ✨ Funcionalidades e Presets da FCTE-UnB

A interface foi dividida em duas abas principais conectadas a um banner comparativo em tempo real (**Programação Dinâmica vs. Algoritmo Ambicioso**):

### 1. Aba Grade Ponderada (*Weighted Interval Scheduling*)
* **Presets prontos:**
  * **Semestre FCTE-UnB (10 Disciplinas):** Grade real das `08:00` às `18:00`. O Algoritmo Ambicioso (EFT) fica preso em 5 matérias curtas de baixo peso (`IE, MDS, FSO, REQ, CMP1`) somando **50 pts**, enquanto a PD encontra a combinação ótima `PA, PI2, SBD1, ADS, FRC` somando **106 pts** (**+112%** de ganho).
  * **Caso Extremo — Conflito de Alta Prioridade:** Contrasta `Prática de Eletrônica Digital 1` (`PED1`, **1 pt**) contra `Trabalho de Conclusão de Curso 1` (`TCC1`, **999 pts**), evidenciando a falha da escolha local.
* **Recursos visuais e interativos:**
  * Diagrama de Gantt ordenado por término com 4 estados visuais (*PD*, *Ambicioso*, *Ambos*, *Não escolhida*).
  * Sliders e inputs numéricos para editar pesos em tempo real e checkboxes para ativar/desativar disciplinas.
  * Gaveta expansível **Ver Tabela DP (`M[j]` e `p(j)`)** exibindo cada decisão (`Incluir` vs. `Excluir`) e a trilha de reconstrução (`Find-Solution`).

### 2. Aba Mochila de Créditos (*Knapsack 0-1*)
* **Presets prontos:**
  * **Semestre FCTE-UnB — Dilema do Estágio (7 Disciplinas, `W = 16`):** Créditos reais do currículo de Engenharia de Software (FCTE/UnB, `1 créd. = 15h`). O Algoritmo Ambicioso prioriza `Estágio Supervisionado` (`14 créd.`, razão `5.07`) + `PED1` (`2 créd.`) somando **73**, enquanto a PD combina `PA (4) + PI2 (6) + TCC2 (6)` atingindo **80** (**+9,6%**).
  * **Semestre Compacto FCTE-UnB (5 Disciplinas, `W = 12`):** Planejamento enxuto de `12` créditos onde o Algoritmo Ambicioso escolhe `PI2` pela maior razão (`5.17`) + `FSO` + `IE` somando **55**, enquanto a PD combina `FSO (4) + CMP1 (4) + SBD2 (4)` atingindo **60** (**+9,1%**).
* **Recursos visuais e interativos:**
  * Slider interativo de capacidade máxima `W` e edição ao vivo de créditos (`w`) e valor (`v`) por disciplina.
  * Comparativo lado a lado com barras de ocupação da capacidade.
  * **Matriz DP Visual `M[i, w]`** destacando o caminho completo de *backtracking* (`take` em verde, `skip` em azul e `base` em cinza) a partir de `M[n, W]`.

---

## 🧠 Algoritmos Implementados e Fundamentação Teórica

### 1. Weighted Interval Scheduling
* **Objetivo:** Selecionar um subconjunto de disciplinas mutuamente compatíveis (sem choque de horário) que maximize a soma dos pesos/prioridades $v_j$.
* **Por que o Algoritmo Ambicioso falha:** Ordenar pelo término mais cedo (*Earliest Finish Time*) ignora os pesos — uma disciplina curta de peso $1$ pode bloquear uma disciplina prioritária de peso $999$.
* **Estrutura de PD:**
  1. Ordenam-se as disciplinas por horário de término crescente (`f₁ ≤ f₂ ≤ ... ≤ fₙ`) via MergeSort manual (`O(n log n)`).
  2. Calcula-se $p(j)$ via **busca binária** (`O(n log n)`): maior índice $i < j$ tal que $f_i \le s_j$ (ou $0$ caso inexistente).
  3. Preenche-se a tabela $M[0 \dots n]$ de forma *bottom-up* (`O(n)`):

```math
M[0] = 0, \qquad M[j] = \max\Big(v_j + M[p(j)],\; M[j - 1]\Big)
```

  4. Reconstrói-se o conjunto ótimo (`Find-Solution`) em `O(n)` retrocedendo a partir de $j = n$.

### 2. Problema da Mochila 0-1 / Knapsack
* **Objetivo:** Dado um teto inteiro de créditos $W$ e $n$ disciplinas com custo $w_i$ e ganho acadêmico $v_i$, escolher o subconjunto de valor máximo respeitando $\sum w_i \le W$.
* **Por que o Algoritmo Ambicioso falha:** Escolher itens pela maior razão $v_i / w_i$ pode desperdiçar capacidade residual ou bloquear combinações mais valiosas (por exemplo, com `W = 16`, a heurística ambiciosa soma **73** contra **80** na PD).
* **Estrutura de PD:**
  1. Constrói-se a matriz $M[0 \dots n][0 \dots W]$ com subestrutura ótima em duas variáveis `(i, w)`:

```math
M[i, w] = \begin{cases} 0 & \text{se } i = 0 \\ M[i - 1, w] & \text{se } w_i > w \\ \max\Big(M[i - 1, w],\; v_i + M[i - 1, w - w_i]\Big) & \text{caso contrário} \end{cases}
```

  2. A reconstrução percorre a matriz de $M[n, W]$ até $i = 0$ em `O(n)`, registrando cada célula visitada para destaque visual na interface.
* **Complexidade Pseudopolinomial:** Tempo e espaço $\Theta(n \cdot W)$ (polinomial no valor numérico de $W$, não no número de bits de entrada).

---

## 📊 Análise de Complexidade

| Algoritmo | Paradigma | Melhor Caso | Pior Caso | Espaço Auxiliar |
| :--- | :--- | :---: | :---: | :---: |
| **Weighted Interval Scheduling** | PD Bottom-Up + Busca Binária | $\Omega(n \log n)$ | $O(n \log n)$ | $O(n)$ |
| **Reconstrução (`Find-Solution`)** | Backtracking sobre $M[j]$ | $\Omega(n)$ | $O(n)$ | $O(n)$ |
| **Mochila 0-1 (Knapsack)** | PD Tabular 2D | $\Theta(n \cdot W)$ | $\Theta(n \cdot W)$ | $\Theta(n \cdot W)$ |
| **Comparativos Ambiciosos** | Algoritmo Ambicioso (contraste) | $\Omega(n \log n)$ | $O(n \log n)$ | $O(n)$ |

Onde $n$ é a quantidade de disciplinas avaliadas e $W$ é a capacidade máxima inteira de créditos.

---

## 🛠️ Tecnologias Utilizadas

* **React 19:** Interface declarativa e gerenciamento de estado reativo.
* **Vite:** Servidor de desenvolvimento e empacotamento rápido.
* **Tailwind CSS v4:** Estilização utilitária responsiva.
* **JavaScript Moderno (ES6+):** Implementação manual dos algoritmos de PD, ordenação e busca binária sem bibliotecas externas.
* **Node.js:** Ambiente para execução dos testes unitários automatizados.

---

## 📂 Estrutura de Diretórios

```text
G16_Programacao_Dinamica_PA-26.2/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ComparisonBanner.jsx    # Cards comparativos PD vs. Algoritmo Ambicioso
│   │   ├── KnapsackPlanner.jsx     # Slider de capacidade W e Matriz DP M[i, w] interativa
│   │   └── WeightedSchedule.jsx    # Gantt ponderado e tabela M[j] / p(j)
│   ├── utils/
│   │   ├── dynamicProgramming.js   # MergeSort, busca binária p(j), WIS, Knapsack 0-1 e Ambiciosos
│   │   └── semesterData.js         # Catálogo de disciplinas reais da FCTE-UnB e presets
│   ├── App.jsx                     # Navegação entre os dois painéis de Programação Dinâmica
│   ├── index.css                   # Configuração do Tailwind CSS v4
│   └── main.jsx
├── test-algorithms.js              # Suite de testes unitários e casos de borda
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Instalação e Execução

### Pré-requisitos

* **Node.js** (versão 18 ou superior)
* **npm** (ou **pnpm** / **yarn**)

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/projeto-de-algoritmos-2026/G16_Programacao_Dinamica_PA-26.2.git
   ```

2. **Acesse a pasta do projeto:**
   ```bash
   cd G16_Programacao_Dinamica_PA-26.2
   ```

3. **Instale as dependências:**
   ```bash
   npm install
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

5. **Acesse no navegador:**
   Abra [http://localhost:5173](http://localhost:5173) para interagir com o **UnB Grade Planner Pro**.

6. **Execute a suite de testes automatizados:**
   ```bash
   node test-algorithms.js
   ```

---

## 🧪 Casos de Borda e Validações Algorítmicas

A suite `test-algorithms.js` valida formalmente a corretude dos dois algoritmos em cenários de referência, extremos e reais da UnB:

1. **Conflito Extremo de Prioridades:** Confirma que, diante de uma disciplina curta de peso $1$ competindo com uma disciplina longa de peso $999$, o Algoritmo Ambicioso (EFT) obtém apenas $1$ enquanto a PD encontra o ótimo global $999$.
2. **Predecessores `p(j)` via Busca Binária:** Verifica em um conjunto de 8 intervalos sobrepostos que `p(2) = 0`, `p(7) = 3` e `p(8) = 5`, além da igualdade entre a soma reconstruída e `M[n]`.
3. **Intervalos Adjacentes e Horários `"HH:MM"`:** Garante que uma disciplina terminando às `10:00` e outra iniciando às `10:00` são compatíveis (`fᵢ ≤ sⱼ`).
4. **Cenário de Referência da Mochila 0-1 (`W = 11`):** Confirma que o Algoritmo Ambicioso por razão $v_i / w_i$ obtém **35** (`{5, 2, 1}`), enquanto a PD preenche `M[5][11] = 40` e o *backtracking* reconstrói exatamente `{3, 4}`.
5. **Presets Reais FCTE-UnB (`semesterData.js`):** Valida a grade de 10 disciplinas (`unbDefault`: **106 pts** na PD com `PA, PI2, SBD1, ADS, FRC` vs. **50 pts** no Algoritmo Ambicioso), o dilema do estágio na Mochila (`unbSemester` com `W = 16`: **80** na PD com `PA, PI2, TCC2` vs. **73** no Algoritmo Ambicioso com `EST, PED1`) e o semestre compacto (`compactSemester` com `W = 12`: **60** com `FSO, CMP1, SBD2` vs. **55** com `PI2, FSO, IE`).
6. **Casos Degenerados e Limites:** Valida retorno seguro sem erros para listas vazias (`[]`), lista unitária, capacidade `W = 0` e cenários onde todos os itens excedem `W`.
