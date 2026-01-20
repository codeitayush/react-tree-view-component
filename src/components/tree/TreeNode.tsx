import React, { useMemo, useRef, useState } from 'react';
import type { TreeNode as TNode } from './types';
import { useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

interface Props {
  node: TNode;
  depth: number;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  onAddChild: (parentId: string, name?: string) => void;
  onStartEdit: (id: string) => void;
  onSaveEdit: (id: string, name: string) => void;
  onCancelEdit: () => void;
  onDelete: (id: string) => void;
  editingId: string | null;
  renderChildren: (children: TNode[] | undefined, depth: number, parentId: string) => React.ReactNode;
}

export const TreeNode: React.FC<Props> = ({
  node,
  depth,
  isExpanded,
  onToggle,
  onAddChild,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  editingId,
  renderChildren,
}) => {
  const isEditing = editingId === node.id;
  const [tempName, setTempName] = useState(node.name);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: node.id });
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: `drop:${node.id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  } as React.CSSProperties;

  const indent = useMemo(() => ({ '--depth': depth } as React.CSSProperties), [depth]);
  const badgeLetter = useMemo(() => {
    const m = node.name.match(/([A-Z])$/i);
    return (m?.[1] ?? node.name.charAt(0)).toUpperCase();
  }, [node.name]);

  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div ref={setNodeRef} style={style} className={`tv-node ${isOver ? 'droppable-over' : ''}`} data-depth={depth}>
      <div className="tv-row" style={indent}>
        <div className="tv-connectors" aria-hidden />
        <div ref={setDropRef} className="tv-drop" aria-hidden />
        <button className="tv-toggle" onClick={() => onToggle(node.id)} aria-label="toggle">
          {node.hasChildren ? (isExpanded ? '▾' : '▸') : '•'}
        </button>
        <span className={`tv-badge ${depth === 0 ? 'badge-a' : ''}`}>{badgeLetter}</span>

        {!isEditing ? (
          <div className="tv-content" onDoubleClick={() => onStartEdit(node.id)}>
            <span className="tv-label" {...attributes} {...listeners}>{node.name}</span>
            <span className="tv-actions">
              <button className="tv-action" onClick={() => setAdding(true)}>＋</button>
              <button className="tv-action" onClick={() => onStartEdit(node.id)}>✎</button>
              <button
                className="tv-action danger"
                onClick={() => {
                  if (confirm(`Delete "${node.name}" and its children?`)) onDelete(node.id);
                }}
              >🗑</button>
            </span>
          </div>
        ) : (
          <form
            className="tv-edit"
            onSubmit={(e) => {
              e.preventDefault();
              onSaveEdit(node.id, tempName.trim() || node.name);
            }}
          >
            <input
              ref={inputRef}
              className="tv-input"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              autoFocus
              onBlur={() => onCancelEdit()}
            />
          </form>
        )}

        {adding && (
          <form
            className="tv-add"
            onSubmit={(e) => {
              e.preventDefault();
              const v = newName.trim();
              if (v) onAddChild(node.id, v);
              setNewName('');
              setAdding(false);
            }}
          >
            <input
              className="tv-input"
              placeholder="New node"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
              onBlur={() => { setAdding(false); setNewName(''); }}
            />
          </form>
        )}
      </div>

      {isExpanded && node.children && node.children.length > 0 && (
        <div className="tv-children">
          {renderChildren(node.children, depth + 1, node.id)}
        </div>
      )}
    </div>
  );
};
