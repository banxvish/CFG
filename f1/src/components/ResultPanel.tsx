import { ParseResult } from '@/types/cfg';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

interface ResultPanelProps {
  result: ParseResult | null;
  isLoading: boolean;
}

/** Maps the backend bg_color field to Tailwind-compatible utility classes */
const STATUS_STYLES: Record<string, { bg: string; text: string; icon: typeof CheckCircle2 }> = {
  green: {
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    text: 'text-emerald-400',
    icon: CheckCircle2,
  },
  red: {
    bg: 'bg-red-500/10 border-red-500/20',
    text: 'text-red-400',
    icon: AlertTriangle,
  },
  gray: {
    bg: 'bg-zinc-500/10 border-zinc-500/20',
    text: 'text-zinc-400',
    icon: XCircle,
  },
};

export default function ResultPanel({ result, isLoading }: ResultPanelProps) {
  if (isLoading) {
    return (
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <div className="w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <span className="text-xs text-muted-foreground">Parsing...</span>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="px-4 py-3 border-b border-border flex items-center gap-2 text-muted-foreground">
        <Info className="w-3.5 h-3.5" />
        <span className="text-xs">Enter a grammar and test string, then click Parse &amp; Analyze</span>
      </div>
    );
  }

  const style = STATUS_STYLES[result.bg_color] || STATUS_STYLES.gray;
  const StatusIcon = style.icon;

  return (
    <div className="flex flex-col border-b border-border bg-background">
      <div className={`px-4 py-3 flex items-center gap-4 animate-fade-in ${style.bg} border-b border-border`}>
        {/* Parse status */}
        <div className="flex items-center gap-1.5">
          <StatusIcon className={`w-4 h-4 ${style.text}`} />
          <span className={`text-sm font-semibold ${style.text}`}>
            {result.status}
          </span>
        </div>

        {/* Tree count */}
        {result.trees.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {result.trees.length} tree{result.trees.length !== 1 ? 's' : ''} found
          </span>
        )}
      </div>

      <div className="px-4 py-3 animate-fade-in flex flex-col gap-3">
        <div className="text-sm">
          <span className="font-semibold text-foreground">Explanation:</span>
          <p className="text-muted-foreground mt-0.5 whitespace-pre-wrap">{result.reason}</p>
        </div>
        
        {result.status === 'Ambiguous' && result.problematic_rule && result.fixed_grammar && (
          <div className="text-sm border-t border-border pt-3 mt-1">
            <span className="font-semibold text-foreground">Cause of Ambiguity:</span>
            <div className="mt-1 mb-3">
              <span className="text-red-400 font-mono bg-red-500/10 px-2 py-1 rounded text-xs border border-red-500/20">{result.problematic_rule}</span>
            </div>
            
            <span className="font-semibold text-foreground block mb-1">Suggested Fixed Grammar:</span>
            <pre className="text-muted-foreground bg-secondary/50 p-3 rounded-md border border-border overflow-x-auto whitespace-pre-wrap font-mono text-xs max-h-48 overflow-y-auto">{result.fixed_grammar}</pre>
          </div>
        )}

        <div className="text-sm p-3 bg-secondary/50 rounded-md border border-border">
          <div className="font-semibold text-foreground flex items-center gap-1.5 mb-1">
            <Info className="w-4 h-4 text-blue-400" />
            Suggested Fix:
          </div>
          <p className="text-muted-foreground whitespace-pre-wrap">{result.suggestion}</p>
        </div>
      </div>
    </div>
  );
}
