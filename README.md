# CFG Parser & Ambiguity Detector

## Overview
A web-based tool for parsing Context-Free Grammars (CFG), detecting grammatical ambiguity, and providing interactive visualizations of parse trees. Built with React on the frontend and Flask on the backend, it utilizes Natural Language Toolkit (NLTK) to perform robust parsing and logic generation.

## Features
- **Ambiguity Analyzer, Debugger & Fixer**: Evaluates generic context-free grammars, detects ambiguity, and provides intelligent, pattern-based feedback explaining *why* a grammar is ambiguous. It also extracts the exact problematic rule and generates a ready-to-use fixed grammar snippet.
- **Parse Tree Visualization**: Converts parse results into interactive, web-based graphical trees via D3.js.
- **Dynamic Interaction**: Removes terminal nodes interactively and updates structural logic in real-time.
- **Pre-configured Examples**: Test environments with established ambiguous and non-ambiguous cases.

## System Requirements
- Node.js (v16.x or newer)
- Python (v3.8 or newer)
- npm or yarn

## Repository Structure

```text
cfg_parser/
├── backend/
│   ├── app.py                 # Flask REST application entry point
│   ├── grammar_logic.py       # Core CFG parsing and NLTK logic
│   ├── requirements.txt       # Python dependencies
│   └── tests/                 # Backend component tests
└── f1/                        # React + Vite + TypeScript frontend
    ├── .env                   # Environment config (VITE_API_URL)
    ├── src/
    │   ├── api/
    │   │   └── parseApi.ts    # API communication layer (Axios)
    │   ├── App.tsx            # Main React application
    │   ├── pages/
    │   │   └── Index.tsx      # Primary page with parse flow
    │   ├── components/        # React UI components
    │   │   ├── TreeViewer.tsx  # D3.js parse tree visualization
    │   │   ├── ResultPanel.tsx # Status banner (Ambiguous/Unambiguous/Not Recognized)
    │   │   ├── GrammarInput.tsx
    │   │   └── ExamplesPanel.tsx
    │   ├── types/
    │   │   └── cfg.ts         # TypeScript types (TreeNode, ParseResult, etc.)
    │   └── ...
    ├── package.json           # Node project metadata and dependencies
    └── vite.config.ts         # Vite bundler configuration
```

## Setup and Installation

### 1. Backend Service (Flask)
The backend logic operates as a REST API. It handles the grammar parsing via Python and NLTK.

Navigate to the backend directory:
```bash
cd backend
```

Create a virtual environment:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python -m venv venv
source venv/bin/activate
```

Install the required Python packages:
```bash
pip install -r requirements.txt
```

Start the application server:
```bash
python app.py
```
The Flask API will run on `http://localhost:5000` by default.

### 2. Frontend Client (React)
The frontend utilizes React and Vite to deliver the user interface and structural tree visualizations.

Open a new terminal session and navigate to the frontend directory:
```bash
cd frontend
```

Install Node dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
The React application will be available at `http://localhost:5173`.

## Usage
1. Access the frontend application at `http://localhost:5173`.
2. Provide your CFG rules in standard notation (e.g., `S -> A | B`).
3. Enter the test string to evaluate against the provided grammar rules.
4. Execute **Parse & Analyze** to process the logic and detect potential ambiguity.
5. Review the generated visualizations of valid parse trees and interact with terminal nodes.

## Frontend–Backend Integration

The React frontend communicates with the Flask backend through a clean, dedicated API layer. All network calls are isolated in `src/api/parseApi.ts` — components never make inline HTTP requests.

### API Endpoint

| Method | URL            | Description                                  |
| ------ | -------------- | -------------------------------------------- |
| POST   | `/parse`       | Parse a grammar and detect ambiguity         |

### Request Body

```json
{
  "grammar": "S -> a S b | a b",
  "string": "a a b b"
}
```

### Response (Success — 200)

```json
{
  "status": "Ambiguous" | "Unambiguous" | "Not Recognized",
  "bg_color": "red" | "green" | "gray",
  "reason": "Ambiguity occurs because the grammar does not define operator precedence...",
  "suggestion": "Define precedence levels by splitting grammar rules...",
  "problematic_rule": "E -> E + E",
  "fixed_grammar": "Expr -> Expr + Term | Term\nTerm -> Term * Factor | Factor\nFactor -> number",
  "trees": [
    {
      "name": "S",
      "children": [
        { "name": "a", "attributes": { "id": "uuid", "isTerminal": true } },
        { "name": "S", "children": [...] }
      ],
      "attributes": { "id": "uuid", "isTerminal": false }
    }
  ]
}
```

### Error Responses

| Status | Body                                          | Trigger                        |
| ------ | --------------------------------------------- | ------------------------------ |
| 400    | `{ "error": "Missing grammar or test string" }` | Empty grammar or test string   |
| 500    | `{ "error": "Invalid Grammar: ..." }`           | Malformed grammar rules        |

### Environment Configuration

Create a `.env` file inside `f1/` (the frontend directory):

```env
VITE_API_URL=http://localhost:5000
```

Vite exposes this as `import.meta.env.VITE_API_URL` at build time. If the variable is not set, the API layer defaults to `http://localhost:5000`.

### Error Handling Strategy

The frontend handles the following edge cases:

- **Empty grammar or string** → Client-side validation error shown before any network request.
- **Backend down / unreachable** → Displays "Server not reachable" with the configured URL.
- **Request timeout (30 s)** → Shows a timeout message.
- **Invalid grammar (500)** → Surfaces the backend's error message directly.
- **No trees (Not Recognized)** → Renders gracefully with a gray status banner and empty tree viewer.

### Data Flow

```
User clicks "Parse & Analyze"
  → Index.tsx validates inputs
  → parseCFG(grammar, input)        [src/api/parseApi.ts]
  → POST /parse                     [Flask backend]
  ← { status, bg_color, trees, reason, suggestion, problematic_rule, fixed_grammar }
  → setResult(response)
  → ResultPanel renders status banner, explanation, problematic rule, and fixed grammar snippet
  → TreeViewer renders D3.js parse trees (side-by-side if multiple)
```

## Contributing
For code contributions, please fork the repository, create a feature branch, and submit a pull request outlining the scope of your changes. Ensure you include relevant tests for updated parsing logic.

## License
MIT License
