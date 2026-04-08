export interface TreeNode {
  name: string;
  children?: TreeNode[];
  attributes?: {
    id: string;
    isTerminal: boolean;
  };
  _collapsed?: boolean;
  id?: string;
}

export type ParseStatus = 'Ambiguous' | 'Unambiguous' | 'Not Recognized';
export type StatusBgColor = 'red' | 'green' | 'gray';

export interface ParseResult {
  status: ParseStatus;
  bg_color: StatusBgColor;
  trees: TreeNode[];
  reason: string;
  suggestion: string;
  problematic_rule?: string;
  fixed_grammar?: string;
}

export type AppMode = 'parsing' | 'ambiguity' | 'examples';

export interface ExampleGrammar {
  name: string;
  description: string;
  grammar: string;
  testString: string;
  isAmbiguous: boolean;
}

/** Shape of error responses from the backend */
export interface ApiErrorResponse {
  error: string;
}
