import { exampleGrammars } from '@/data/examples';
import { ExampleGrammar } from '@/types/cfg';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ExamplesPanelProps {
  onSelect: (example: ExampleGrammar) => void;
}

export default function ExamplesPanel({ onSelect }: ExamplesPanelProps) {
  return (
    <div className="h-full overflow-auto">
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Example Grammars
        </h2>
      </div>
      <div className="p-4 flex flex-col gap-2">
        {exampleGrammars.map((ex, i) => (
          <button
            key={i}
            onClick={() => onSelect(ex)}
            className="text-left p-3 rounded-md border border-border bg-popover hover:border-primary/40 hover:bg-secondary transition-colors group"
          >
            <div className="flex items-center gap-2 mb-1">
              {ex.isAmbiguous ? (
                <AlertTriangle className="w-3.5 h-3.5 text-warning" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
              )}
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                {ex.name}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{ex.description}</p>
            <div className="mt-2 font-mono text-[10px] text-muted-foreground bg-card rounded px-2 py-1 line-clamp-2">
              {ex.grammar.split('\n').slice(0, 2).join(' | ')}
              {ex.grammar.split('\n').length > 2 && ' ...'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
