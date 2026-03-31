# Frontend Architecture Documentation (f1)

## Overview

The `f1` directory contains the highly optimized, production-ready React frontend for the **CFG Parser & Ambiguity Detector**. 

The frontend provides an interactive, split-pane user interface allowing users to input context-free grammar rules, parse them against test strings, and visualize the resulting structural logic through robust D3.js trees.

---

## Technical Stack & Infrastructure
- **Framework:** React 18, powered by [Vite](https://vitejs.dev/) utilizing the **SWC (Speedy Web Compiler)** plugin for lightning-fast module compilation.
- **Language:** TypeScript for strict domain typing (found in `src/types/cfg.ts`).
- **Styling UI:** [Tailwind CSS](https://tailwindcss.com/) paired with [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives) for accessible, premium modular components.
- **Visualizations:** [D3.js](https://d3js.org/) handles raw graph math and layout mapping seamlessly inside standard React lifecycle hooks.
- **Package Manager:** Designed with **Bun** configurations (`bun.lock`) emphasizing max speed.

---

## Architecture Layout (`src/`)

### 1. `pages/Index.tsx`
The primary operational page of the application wrapping the entire layout system. 
- Maintains the top-level application states (`grammar`, `inputString`, `result`, `isLoading`, `error`).
- Splits the view into a left-side input panel (`GrammarInput` or `ExamplesPanel`) and a right-side visualization/results area (`TreeViewer` & `ResultPanel`).
- Evaluates `$VITE_API_URL` to determine routing:
  - If a backend exists, it hooks into an `axios.post` pointing to `/parse`.
  - **Failsafe System:** If no backend is configured, it falls back to a clever `mockParse` function (simulating a 600ms load delay) ensuring users can still interact with the UI.

### 2. `components/TreeViewer.tsx`
The most complex and powerful component in the UI layer. 
- **D3 Integration:** Rather than relying on a heavy or inflexible react-d3 abstraction, this builds standard `d3.hierarchy()` objects natively on top of SVG refs mapping `x` and `y` coordinates to SVG `<path>` and `<circle>` nodes.
- **Rich Interaction:** 
  - Zooming/Panning functionalities (`d3.zoom`).
  - Terminal vs Non-terminal toggle layers.
  - Hover tooltips mapped contextually to screen coordinates.
  - Recursive tree path highlighting (highlighting subtrees upon click).

### 3. `lib/mockParser.ts`
A very powerful developer-experience (DX) addition. 
- Capable of natively reading basic CFG syntaxes via Regex constraints (`/^\s*(\S+)\s*->\s*(.+)$/`).
- If the Flask backend API is down, this module attempts a mock translation of the input grammar into a nested `TreeNode[]` mapping logic (with a recursion lock at depth 6 to prevent memory crashes) so the D3 viewer doesn't freeze or throw unstructured undefined errors.

### 4. `components/ui/`
This folder contains the raw primitive Radix UI components (Tooltips, Buttons, Toasts) injected by the `shadcn` CLI. These files abstract complex accessibility logic (WAI-ARIA compliance) without enforcing black-box logic.

---

## Data Flow (State Management)
The application relies heavily on one-way data flow via React Hooks.

1. **Input Stage:** The user modifies text in `<GrammarInput />`.
2. **Action:** The user clicks `Parse`. `Index.tsx` trips `setIsLoading(true)`.
3. **Execution:** An axial HTTP network call fires via `axios`.
4. **Hydration:** The structured JSON responses from the backend hit `setResult()`.
5. **Re-render:** `<ResultPanel />` processes the ambiguity status to change UI highlights (Red vs Green). `<TreeViewer />` detects the new array of distinct trees, re-instantiates `d3.tree` layouts, and paints the paths smoothly utilizing `.transition().duration(600)` delay chains.

---

## Future Extensibility
Because the architecture employs distinct abstractions, implementing features like "Live Grammar Evaluation" (evaluating while typing) could securely be implemented inside `Index.tsx` by exchanging standard states for standard debounce logic.
