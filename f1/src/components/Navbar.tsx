import { AppMode } from '@/types/cfg';
import { GitBranch, TreePine, BookOpen, FlaskConical } from 'lucide-react';

interface NavbarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const modes: { key: AppMode; label: string; icon: React.ReactNode }[] = [
  { key: 'parsing', label: 'Parsing', icon: <TreePine className="w-4 h-4" /> },
  { key: 'ambiguity', label: 'Ambiguity', icon: <GitBranch className="w-4 h-4" /> },
  { key: 'examples', label: 'Examples', icon: <BookOpen className="w-4 h-4" /> },
];

export default function Navbar({ mode, onModeChange }: NavbarProps) {
  return (
    <header className="h-12 border-b border-border bg-card flex items-center px-4 gap-6 shrink-0">
      <div className="flex items-center gap-2">
        <FlaskConical className="w-5 h-5 text-primary" />
        <span className="font-semibold text-sm tracking-tight text-foreground">
          CFG Parser
        </span>
        <span className="text-xs text-muted-foreground font-mono ml-1">v1.0</span>
      </div>

      <nav className="flex items-center gap-1 ml-4">
        {modes.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => onModeChange(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === key
                ? 'bg-primary/15 text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <span className="text-[10px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-secondary">
          Earley Parser
        </span>
      </div>
    </header>
  );
}
