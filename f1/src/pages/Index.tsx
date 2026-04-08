import { useState, useCallback, useRef, useEffect } from 'react';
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

  const [isResultPanelCollapsed, setIsResultPanelCollapsed] = useState(false);
  const isCollapsedRef = useRef(isResultPanelCollapsed);
  isCollapsedRef.current = isResultPanelCollapsed;
  const pageRef = useRef<HTMLDivElement>(null);
  const scrollLockRef = useRef(false);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const handleNativeWheel = (e: WheelEvent) => {
      // 1. Safe traversal for editable/scrollable regions (Textareas, overflow containers)
      let node = e.target as HTMLElement | Element | null;
      let isInsideScrollable = false;
      
      while (node && node !== page) {
        if (node.tagName && node.tagName.toUpperCase() === 'TEXTAREA') {
          isInsideScrollable = true;
          break;
        }
        
        // Ensure the node is an HTMLElement to use offsetHeight / scrollHeight reliably
        if (node instanceof HTMLElement && node.scrollHeight > node.clientHeight) {
          const style = window.getComputedStyle(node);
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
            isInsideScrollable = true;
            break;
          }
        }
        node = node.parentElement;
      }
      
      if (isInsideScrollable) return;

      // 2. Fixed Duration Lock (prevents infinite loop debounce from sensitive trackpad momentum)
      if (scrollLockRef.current) {
        e.stopPropagation();
        return;
      }

      // 3. Evaluate Scroll Intent
      if (e.deltaY > 5 && !isCollapsedRef.current) {
        setIsResultPanelCollapsed(true);
        scrollLockRef.current = true;
        e.stopPropagation();
        setTimeout(() => { scrollLockRef.current = false; }, 800);
      } else if (e.deltaY < -5 && isCollapsedRef.current) {
        setIsResultPanelCollapsed(false);
        scrollLockRef.current = true;
        e.stopPropagation();
        setTimeout(() => { scrollLockRef.current = false; }, 800);
      }
    };

    page.addEventListener('wheel', handleNativeWheel, { capture: true, passive: false });
    return () => {
      page.removeEventListener('wheel', handleNativeWheel, { capture: true });
    };
  }, []);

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
    <div ref={pageRef} className="flex flex-col h-screen overflow-hidden">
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
        <div className="flex-1 flex flex-col bg-background overflow-hidden relative">
          <div 
            className="grid transition-all duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ 
              gridTemplateRows: isResultPanelCollapsed ? '0fr' : '1fr',
              opacity: isResultPanelCollapsed ? 0 : 1,
              transform: isResultPanelCollapsed ? 'translateY(-40px)' : 'translateY(0)',
              marginTop: isResultPanelCollapsed ? '-20px' : '0'
            }}
          >
            <div className="overflow-hidden">
              <ResultPanel result={result} isLoading={isLoading} />
            </div>
          </div>
          <TreeViewer
            trees={result?.trees || []}
            isAmbiguous={result?.status === 'Ambiguous'}
          />
        </div>
      </div>
    </div>
  );
}
