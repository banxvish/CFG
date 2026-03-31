import { ExampleGrammar } from '@/types/cfg';

export const exampleGrammars: ExampleGrammar[] = [
  {
    name: 'Ambiguous Arithmetic',
    description: 'Classic ambiguous expression grammar — multiple parse trees for "a + a * a"',
    grammar: `E -> E + E\nE -> E * E\nE -> a`,
    testString: 'a + a * a',
    isAmbiguous: true,
  },
  {
    name: 'Unambiguous Arithmetic',
    description: 'Properly prioritized expression grammar with left recursion removed',
    grammar: `E -> E + T\nE -> T\nT -> T * F\nT -> F\nF -> ( E )\nF -> a`,
    testString: 'a + a * a',
    isAmbiguous: false,
  },
  {
    name: 'Dangling Else',
    description: 'The classic dangling else ambiguity in if-then-else statements',
    grammar: `S -> if C then S else S\nS -> if C then S\nS -> a\nC -> b`,
    testString: 'if b then if b then a else a',
    isAmbiguous: true,
  },
  {
    name: 'Balanced Parentheses',
    description: 'Simple unambiguous grammar for matched parentheses',
    grammar: `S -> ( S ) S\nS -> ε`,
    testString: '( ( ) ) ( )',
    isAmbiguous: false,
  },
  {
    name: 'Palindrome',
    description: 'Grammar for palindromes over {a, b}',
    grammar: `S -> a S a\nS -> b S b\nS -> a\nS -> b\nS -> ε`,
    testString: 'a b a',
    isAmbiguous: false,
  },
  {
    name: 'Boolean Logic (Ambiguous)',
    description: 'Ambiguous boolean expressions with AND, OR, NOT operations',
    grammar: `B -> B or B\nB -> B and B\nB -> not B\nB -> ( B )\nB -> true\nB -> false`,
    testString: 'true or false and not true',
    isAmbiguous: true,
  },
  {
    name: 'Binary Strings',
    description: 'Grammar that generates binary strings of odd length with alternating bits',
    grammar: `S -> 0 A\nS -> 1 B\nS -> 0\nS -> 1\nA -> 1 S\nB -> 0 S`,
    testString: '0 1 0 1 0',
    isAmbiguous: false,
  }
];
