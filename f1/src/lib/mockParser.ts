import { ParseResult, TreeNode } from '@/types/cfg';

// A simple mock parser for demo purposes when no backend is available.
// Generates plausible parse trees based on the grammar rules.

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function parseGrammarRules(grammar: string): Map<string, string[][]> {
  const rules = new Map<string, string[][]>();
  const lines = grammar.split('\n').filter(l => l.trim());
  
  for (const line of lines) {
    const match = line.match(/^\s*(\S+)\s*->\s*(.+)$/);
    if (!match) continue;
    const [, lhs, rhs] = match;
    const alternatives = rhs.split('|').map(alt => 
      alt.trim().split(/\s+/).filter(s => s)
    );
    const existing = rules.get(lhs) || [];
    rules.set(lhs, [...existing, ...alternatives]);
  }
  return rules;
}

function buildMockTree(
  rules: Map<string, string[][]>,
  symbol: string,
  depth: number = 0,
  altIndex: number = 0
): TreeNode {
  const id = generateId();
  const alts = rules.get(symbol);
  
  if (!alts || depth > 6) {
    return { name: symbol, id };
  }
  
  const chosenAlt = alts[altIndex % alts.length];
  const children: TreeNode[] = chosenAlt.map(s => {
    if (s === 'ε' || s === 'epsilon') {
      return { name: 'ε', id: generateId() };
    }
    if (rules.has(s)) {
      return buildMockTree(rules, s, depth + 1, 0);
    }
    return { name: s, id: generateId() };
  });
  
  return { name: symbol, children, id };
}

export function mockParse(grammar: string, input: string): ParseResult {
  if (!grammar.trim()) {
    return { status: 'Not Recognized', bg_color: 'gray', trees: [] };
  }
  if (!input.trim()) {
    return { status: 'Not Recognized', bg_color: 'gray', trees: [] };
  }
  
  const rules = parseGrammarRules(grammar);
  if (rules.size === 0) {
    return { status: 'Not Recognized', bg_color: 'gray', trees: [] };
  }
  
  const startSymbol = rules.keys().next().value!;
  const startAlts = rules.get(startSymbol);
  
  // Simulate ambiguity if the start symbol has multiple alternatives
  const isAmbiguous = (startAlts?.length || 0) > 1;
  
  const tree1 = buildMockTree(rules, startSymbol, 0, 0);
  
  if (isAmbiguous) {
    const tree2 = buildMockTree(rules, startSymbol, 0, 1);
    return {
      status: 'Ambiguous',
      bg_color: 'red',
      trees: [tree1, tree2],
    };
  }
  
  return {
    status: 'Unambiguous',
    bg_color: 'green',
    trees: [tree1],
  };
}
