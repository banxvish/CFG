import { useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import GrammarInput from '@/components/GrammarInput';
import TreeViewer from '@/components/TreeViewer';
import ResultPanel from '@/components/ResultPanel';
import ExamplesPanel from '@/components/ExamplesPanel';
import { AppMode, ParseResult, ExampleGrammar } from '@/types/cfg';
import { parseCFG } from '@/api/parseApi';

export default function Index() {
  const [mode, setMode] = useState<AppMode>('parsing');
  const [grammar, setGrammar] = useState('');
  const [inputString, setInputString] = useState('');
  const [result, setResult] = useState<ParseResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleParse = useCallback(async () => {
    // Client-side validation
    if (!grammar.trim()) {
      setError('Please provide grammar rules.');
      return;
    }
    if (!inputString.trim()) {
      setError('Please provide a test string.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await parseCFG(grammar, inputString);
      setResult(response);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to parse grammar.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [grammar, inputString]);

  const handleLoadExample = useCallback(() => {
    setMode('examples');
  }, []);

  const handleSelectExample = useCallback((example: ExampleGrammar) => {
    setGrammar(example.grammar);
    setInputString(example.testString);
    setResult(null);
    setError(null);
    setMode('parsing');
  }, []);

  const handleClear = useCallback(() => {
    setGrammar('');
    setInputString('');
    setResult(null);
    setError(null);
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Navbar mode={mode} onModeChange={setMode} />

      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <div className="w-[360px] shrink-0 border-r border-border bg-card flex flex-col overflow-hidden">
          {mode === 'examples' ? (
            <ExamplesPanel onSelect={handleSelectExample} />
          ) : (
            <GrammarInput
              grammar={grammar}
              inputString={inputString}
              onGrammarChange={setGrammar}
              onInputChange={setInputString}
              onParse={handleParse}
              onLoadExample={handleLoadExample}
              onClear={handleClear}
              isLoading={isLoading}
              error={error}
            />
          )}
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col bg-background overflow-hidden">
          <ResultPanel result={result} isLoading={isLoading} />
          <TreeViewer
            trees={result?.trees || []}
            isAmbiguous={result?.status === 'Ambiguous'}
          />
        </div>
      </div>
    </div>
  );
}
