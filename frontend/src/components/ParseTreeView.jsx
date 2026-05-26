import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import useCompilerStore from '../stores/compilerStore';

/** Flatten an AST dict into a d3-compatible hierarchical structure */
function flattenAST(node) {
  if (!node) return null;

  const result = {
    name: nodeLabel(node),
    type: node.type,
    data: node,
  };

  const childrenArrays = [];

  // Gather children from all possible child fields
  if (node.children) childrenArrays.push(...node.children);
  if (node.left) childrenArrays.push(node.left);
  if (node.right) childrenArrays.push(node.right);
  if (node.value && typeof node.value === 'object') childrenArrays.push(node.value);
  if (node.condition) childrenArrays.push(node.condition);
  if (node.thenBlock) childrenArrays.push(...node.thenBlock);
  if (node.elseBlock) childrenArrays.push(...node.elseBlock);
  if (node.body) childrenArrays.push(...node.body);
  if (node.expression) childrenArrays.push(node.expression);
  if (node.operand) childrenArrays.push(node.operand);

  const validChildren = childrenArrays
    .filter((c) => c && typeof c === 'object' && c.type)
    .map(flattenAST)
    .filter(Boolean);

  if (validChildren.length > 0) {
    result.children = validChildren;
  }

  return result;
}

function nodeLabel(node) {
  switch (node.type) {
    case 'Program': return 'Program';
    case 'VarDecl': return `${node.varType} ${node.name}`;
    case 'Assignment': return `${node.name} =`;
    case 'BinaryOp': return node.operator;
    case 'UnaryOp': return node.operator;
    case 'NumberLiteral': return String(node.value);
    case 'FloatLiteral': return String(node.value);
    case 'StringLiteral': return `"${node.value}"`;
    case 'BoolLiteral': return String(node.value);
    case 'Identifier': return node.name;
    case 'IfStmt': return 'if';
    case 'WhileStmt': return 'while';
    case 'PrintStmt': return 'print';
    case 'Block': return '{ }';
    default: return node.type;
  }
}

const NODE_COLORS = {
  Program: '#8b5cf6',
  VarDecl: '#00d68f',
  Assignment: '#06b6d4',
  BinaryOp: '#f5a623',
  UnaryOp: '#f5a623',
  Identifier: '#3b82f6',
  NumberLiteral: '#f59e0b',
  FloatLiteral: '#f59e0b',
  StringLiteral: '#00d68f',
  BoolLiteral: '#ef4444',
  IfStmt: '#ec4899',
  WhileStmt: '#ec4899',
  PrintStmt: '#06b6d4',
  Block: '#6b7280',
};

export default function ParseTreeView() {
  const { parserResult } = useCompilerStore();
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });
  const [tooltip, setTooltip] = useState(null);

  // Observe container size
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Render tree with D3 when AST or dimensions change
  useEffect(() => {
    if (!parserResult?.ast || !svgRef.current) return;

    const treeData = flattenAST(parserResult.ast);
    if (!treeData) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const margin = { top: 40, right: 40, bottom: 40, left: 40 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const root = d3.hierarchy(treeData);
    const treeLayout = d3.tree().size([innerW, innerH - 60]);
    treeLayout(root);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Zoom & pan
    const zoom = d3.zoom()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => g.attr('transform', event.transform));
    svg.call(zoom);
    svg.call(zoom.transform, d3.zoomIdentity.translate(margin.left, margin.top));

    // Draw links
    g.selectAll('.link')
      .data(root.links())
      .join('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical().x((d) => d.x).y((d) => d.y))
      .attr('fill', 'none')
      .attr('stroke', '#2a2a3d')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0)
      .transition()
      .duration(600)
      .delay((_, i) => i * 50)
      .attr('opacity', 1);

    // Draw nodes
    const nodes = g.selectAll('.node')
      .data(root.descendants())
      .join('g')
      .attr('class', 'node')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .attr('opacity', 0)
      .style('cursor', 'pointer');

    // Animate nodes appearing
    nodes.transition()
      .duration(400)
      .delay((_, i) => i * 60)
      .attr('opacity', 1);

    // Node circles
    nodes.append('circle')
      .attr('r', 0)
      .attr('fill', (d) => NODE_COLORS[d.data.type] || '#6b7280')
      .attr('stroke', (d) => NODE_COLORS[d.data.type] || '#6b7280')
      .attr('stroke-opacity', 0.3)
      .attr('stroke-width', 4)
      .transition()
      .duration(400)
      .delay((_, i) => i * 60)
      .attr('r', 20);

    // Node labels
    nodes.append('text')
      .text((d) => d.data.name)
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e8e8f0')
      .attr('font-size', '10px')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('font-weight', '500')
      .attr('pointer-events', 'none');

    // Tooltip on hover
    nodes
      .on('mouseenter', (event, d) => {
        const rect = containerRef.current.getBoundingClientRect();
        setTooltip({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top - 10,
          data: d.data,
        });
        d3.select(event.currentTarget).select('circle')
          .transition().duration(200).attr('r', 26);
      })
      .on('mouseleave', (event) => {
        setTooltip(null);
        d3.select(event.currentTarget).select('circle')
          .transition().duration(200).attr('r', 20);
      });

  }, [parserResult, dimensions]);

  if (!parserResult?.ast) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted">
        <div className="text-center">
          <div className="text-4xl mb-3">🌳</div>
          <p className="text-sm">Compile code to see the parse tree</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-full relative overflow-hidden">
      {/* Stats bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center gap-4 px-4 py-2 text-xs text-text-secondary z-10 bg-bg-card/80 backdrop-blur-sm border-b border-border-subtle">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent-blue"></span>
          AST
        </span>
        <span>{parserResult.steps?.length || 0} parse steps</span>
        {parserResult.errors?.length > 0 && (
          <span className="text-accent-red">{parserResult.errors.length} errors</span>
        )}
        <span className="ml-auto text-text-muted">Scroll to zoom • Drag to pan</span>
      </div>

      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} />

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute z-20 glass-panel px-3 py-2 text-xs pointer-events-none"
          style={{ left: tooltip.x, top: tooltip.y, transform: 'translate(-50%, -100%)' }}
        >
          <div className="font-semibold text-text-primary">{tooltip.data.type}</div>
          <div className="text-text-secondary">{tooltip.data.name}</div>
        </div>
      )}
    </div>
  );
}
