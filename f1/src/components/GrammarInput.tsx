import { useState } from 'react';
import { Play, Trash2, BookOpen, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GrammarInputProps {
  grammar: string;
  inputString: string;
  onGrammarChange: (g: string) => void;
  onInputChange: (s: string) => void;
  onParse: () => void;
  onLoadExample: () => void;
  onClear: () => void;
  isLoading: boolean;
  error: string | null;
}

export default function GrammarInput({
  grammar,
  inputString,
  onGrammarChange,
  onInputChange,
  onParse,
  onLoadExample,
  onClear,
  isLoading,
  error,
}: GrammarInputProps) {
  const [focused, setFocused] = useState<string | null>(null);

  const canParse = grammar.trim().length > 0 && inputString.trim().length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Section header */}
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Grammar Rules
        </h2>
      </div>

      {/* Grammar textarea */}
      <div className="flex-1 p-4 flex flex-col gap-3 overflow-auto">
        <div
          className={`flex-1 min-h-[200px] rounded-md border transition-colors ${
            focused === 'grammar' ? 'border-primary ring-1 ring-primary/30' : 'border-border'
          } bg-popover`}
        >
          <textarea
            value={grammar}
            onChange={(e) => onGrammarChange(e.target.value)}
            onFocus={() => setFocused('grammar')}
            onBlur={() => setFocused(null)}
            className="grammar-textarea w-full h-full p-3 bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
            placeholder={`E -> E + T\nE -> T\nT -> T * F\nT -> F\nF -> ( E )\nF -> a`}
            spellCheck={false}
          />
        </div>

        {/* Input string */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
            Test String
          </label>
          <input
            type="text"
            value={inputString}
            onChange={(e) => onInputChange(e.target.value)}
            onFocus={() => setFocused('input')}
            onBlur={() => setFocused(null)}
            className={`w-full px-3 py-2 rounded-md border font-mono text-sm bg-popover text-foreground placeholder:text-muted-foreground outline-none transition-colors ${
              focused === 'input' ? 'border-primary ring-1 ring-primary/30' : 'border-border'
            }`}
            placeholder="a + a * a"
            spellCheck={false}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 border border-destructive/20 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-border flex flex-col gap-2">
        <Button
          onClick={onParse}
          disabled={!canParse || isLoading}
          className="w-full gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {isLoading ? 'Parsing...' : 'Parse & Analyze'}
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onLoadExample} className="flex-1 gap-1.5 text-xs">
            <BookOpen className="w-3.5 h-3.5" />
            Example
          </Button>
          <Button variant="secondary" onClick={onClear} className="flex-1 gap-1.5 text-xs">
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
