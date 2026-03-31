import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { TreeNode } from '@/types/cfg';
import { ZoomIn, ZoomOut, Maximize2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface TreeViewerProps {
  trees: TreeNode[];
  isAmbiguous: boolean;
}

function assignIds(node: TreeNode, prefix = '0'): TreeNode {
  return {
    ...node,
    id: prefix,
    children: node.children?.map((c, i) => assignIds(c, `${prefix}-${i}`)),
  };
}

export default function TreeViewer({ trees, isAmbiguous }: TreeViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showTerminals, setShowTerminals] = useState(true);
  const [, setHighlightedNode] = useState<string | null>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{ x: number; y: number; text: string } | null>(null);

  const renderTree = useCallback((
    svg: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: TreeNode,
    xOffset: number,
    width: number,
    height: number,
    treeIndex: number
  ) => {
    const filteredData = showTerminals ? data : filterTerminals(data);
    if (!filteredData) return;

    const root = d3.hierarchy(filteredData);
    const treeLayout = d3.tree<TreeNode>().size([width - 60, height - 100]);
    treeLayout(root);

    const g = svg.append('g')
      .attr('transform', `translate(${xOffset + 30}, 50)`)
      .attr('class', 'tree-group');

    // Title for each tree
    if (trees.length > 1) {
      g.append('text')
        .attr('x', (width - 60) / 2)
        .attr('y', -25)
        .attr('text-anchor', 'middle')
        .attr('class', 'text-xs')
        .attr('fill', isAmbiguous ? 'hsl(38, 92%, 50%)' : 'hsl(220, 13%, 55%)')
        .attr('font-family', 'Inter, sans-serif')
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .text(`Tree ${treeIndex + 1}`);
    }

    // Links
    g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical<d3.HierarchyPointLink<TreeNode>, [number, number]>()
        .x(d => d[0])
        .y(d => d[1])
        .source(d => [d.source.x, d.source.y] as [number, number])
        .target(d => [d.target.x, d.target.y] as [number, number])
      )
      .attr('opacity', 0)
      .transition()
      .duration(600)
      .delay((_, i) => i * 30)
      .attr('opacity', 1);

    // Nodes
    const nodeSelection = g.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', d => {
        const isTerminal = !d.children || d.children.length === 0;
        return `node ${isTerminal ? 'terminal' : 'nonterminal'}`;
      })
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .attr('opacity', 0)
      .style('cursor', 'pointer');

    nodeSelection.transition()
      .duration(400)
      .delay((_, i) => i * 40)
      .attr('opacity', 1);

    // Node circles
    nodeSelection.append('circle')
      .attr('r', d => (!d.children || d.children.length === 0) ? 4 : 6)
      .attr('fill', d => {
        const isTerminal = !d.children || d.children.length === 0;
        if (isTerminal) return 'hsl(160, 64%, 45%)';
        return 'hsl(210, 78%, 56%)';
      })
      .attr('stroke', 'hsl(220, 13%, 15%)')
      .attr('stroke-width', 2);

    // Node labels
    nodeSelection.append('text')
      .attr('dy', d => (!d.children || d.children.length === 0) ? 18 : -12)
      .attr('text-anchor', 'middle')
      .attr('font-size', d => (!d.children || d.children.length === 0) ? '10px' : '11px')
      .attr('font-weight', d => (!d.children || d.children.length === 0) ? '400' : '600')
      .attr('fill', d => {
        const isTerminal = !d.children || d.children.length === 0;
        return isTerminal ? 'hsl(160, 64%, 45%)' : 'hsl(220, 13%, 91%)';
      })
      .text(d => d.data.name);

    // Interactions
    nodeSelection
      .on('click', function (event, d) {
        event.stopPropagation();
        const nodeId = d.data.id || '';
        setHighlightedNode(prev => prev === nodeId ? null : nodeId);
        
        // Highlight subtree
        const subtreeNodes = new Set<string>();
        function collectIds(node: d3.HierarchyNode<TreeNode>) {
          subtreeNodes.add(node.data.id || '');
          node.children?.forEach(collectIds);
        }
        collectIds(d);

        g.selectAll<SVGCircleElement, d3.HierarchyPointNode<TreeNode>>('.node circle')
          .transition().duration(200)
          .attr('stroke-width', function (nodeData) {
            return subtreeNodes.has(nodeData.data.id || '') ? 3 : 2;
          })
          .attr('stroke', function (nodeData) {
            return subtreeNodes.has(nodeData.data.id || '') ? 'hsl(210, 78%, 56%)' : 'hsl(220, 13%, 15%)';
          });
      })
      .on('mouseenter', function (event, d) {
        const isTerminal = !d.children || d.children.length === 0;
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setTooltipInfo({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top - 30,
            text: `${d.data.name} (${isTerminal ? 'terminal' : 'non-terminal'})`,
          });
        }
      })
      .on('mouseleave', () => {
        setTooltipInfo(null);
      });
  }, [showTerminals, isAmbiguous, trees.length]);

  useEffect(() => {
    if (!containerRef.current || trees.length === 0) return;

    const container = containerRef.current;
    const { width, height } = container.getBoundingClientRect();

    // Clear previous
    d3.select(container).select('svg').remove();

    const svg = d3.select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('class', 'tree-container');

    // Zoom
    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoomBehavior);

    const g = svg.append('g');

    const treesWithIds = trees.map((t, i) => assignIds(t, `t${i}`));
    const treeWidth = width / trees.length;

    treesWithIds.forEach((tree, i) => {
      renderTree(g, tree, i * treeWidth, treeWidth, height - 20, i);
    });

    // Store zoom for controls
    (container as any).__zoom = zoomBehavior;
    (container as any).__svg = svg;

    return () => {
      d3.select(container).select('svg').remove();
    };
  }, [trees, renderTree]);

  const handleZoom = (direction: 'in' | 'out') => {
    const container = containerRef.current;
    if (!container) return;
    const svg = (container as any).__svg;
    const zoom = (container as any).__zoom;
    if (!svg || !zoom) return;

    const factor = direction === 'in' ? 1.3 : 0.7;
    svg.transition().duration(300).call(zoom.scaleBy, factor);
  };

  const handleReset = () => {
    const container = containerRef.current;
    if (!container) return;
    const svg = (container as any).__svg;
    const zoom = (container as any).__zoom;
    if (!svg || !zoom) return;
    svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity);
  };

  if (trees.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM9 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
          </div>
          <p className="text-sm font-medium">No parse trees yet</p>
          <p className="text-xs mt-1">Parse a grammar to see the visualization</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden">
      {/* Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary" size="icon" className="w-7 h-7" onClick={() => handleZoom('in')}>
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Zoom In</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary" size="icon" className="w-7 h-7" onClick={() => handleZoom('out')}>
              <ZoomOut className="w-3.5 h-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Zoom Out</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary" size="icon" className="w-7 h-7" onClick={handleReset}>
              <Maximize2 className="w-3.5 h-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reset View</TooltipContent>
        </Tooltip>
        <div className="w-px h-5 bg-border mx-1" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="w-7 h-7"
              onClick={() => setShowTerminals(p => !p)}
            >
              {showTerminals ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{showTerminals ? 'Hide Terminals' : 'Show Terminals'}</TooltipContent>
        </Tooltip>
      </div>

      {/* Tooltip overlay */}
      {tooltipInfo && (
        <div
          className="absolute z-20 px-2 py-1 rounded bg-surface-overlay text-foreground text-[10px] font-mono pointer-events-none border border-border shadow-lg"
          style={{ left: tooltipInfo.x, top: tooltipInfo.y }}
        >
          {tooltipInfo.text}
        </div>
      )}

      {/* Tree canvas */}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}

function filterTerminals(node: TreeNode): TreeNode | null {
  if (!node.children || node.children.length === 0) return null;
  const filteredChildren = node.children
    .map(filterTerminals)
    .filter((c): c is TreeNode => c !== null);
  if (filteredChildren.length === 0) return { ...node, children: undefined };
  return { ...node, children: filteredChildren };
}
