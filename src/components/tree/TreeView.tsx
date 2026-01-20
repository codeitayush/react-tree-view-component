import React from 'react';
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { TreeData } from './types';
import { TreeNode } from './TreeNode';

interface TreeViewProps {
  data: TreeData;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onAdd: (parentId: string, name?: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onMoveSibling: (fromId: string, toId: string) => void;
  onMoveChild: (fromId: string, parentId: string) => void;
  editingId: string | null;
  onEditStart: (id: string) => void;
  onEditCancel: () => void;
}

export const TreeView: React.FC<TreeViewProps> = ({
  data,
  expandedIds,
  onToggle,
  onAdd,
  onRename,
  onDelete,
  onMoveSibling,
  onMoveChild,
  editingId,
  onEditStart,
  onEditCancel,
}) => {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function renderList(nodes: TreeData | undefined, depth: number, parentId: string | null): React.ReactNode {
    const list = nodes ?? [];
    const ids = list.map((n) => n.id);
    return (
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {list.map((n) => (
          <TreeNode
            key={n.id}
            node={n}
            depth={depth}
            isExpanded={expandedIds.has(n.id)}
            onToggle={onToggle}
            onAddChild={onAdd}
            onStartEdit={onEditStart}
            onSaveEdit={onRename}
            onCancelEdit={onEditCancel}
            onDelete={onDelete}
            editingId={editingId}
            renderChildren={(children, d) => renderList(children, d, n.id)}
          />
        ))}
      </SortableContext>
    );
  }

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over) return;
    const fromId = String(active.id);
    const overId = String(over.id);
    if (fromId === overId) return;
    if (overId.startsWith('drop:')) {
      const parentId = overId.slice('drop:'.length);
      onMoveChild(fromId, parentId);
      return;
    }
    // default to reorder among siblings
    onMoveSibling(fromId, overId);
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="tv-root">
        {renderList(data, 0, null)}
      </div>
    </DndContext>
  );
};
