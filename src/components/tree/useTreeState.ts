import { useCallback, useMemo, useState } from 'react';
import type { TreeData, TreeNode, NodeId } from './types';
import { insertChild, moveAsChild as moveChildUtil, moveAsSibling as moveSiblingUtil, removeNode, updateNode, findNodeAndParent } from './tree-utils';
import { generateChildrenFor } from './mockData';

export function useTreeState(initial: TreeData) {
  const [tree, setTree] = useState<TreeData>(initial);
  const [editingId, setEditingId] = useState<NodeId | null>(null);

  const [expandedIds, setExpandedIds] = useState<Set<NodeId>>(new Set());

  const toggleExpand = useCallback((id: NodeId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    setTree((prev) => {
      // if expanding and children missing but hasChildren, lazy load
      const copy = JSON.parse(JSON.stringify(prev)) as TreeData;
      const { node } = findNodeAndParent(copy, id);
      if (node && node.hasChildren && (!node.children || node.children.length === 0)) {
        // async simulate
        setTimeout(() => {
          const children = generateChildrenFor(id, 3);
          setTree((latest) => updateNode(latest, id, (n) => ({ ...n, children })));
        }, 500);
      }
      return copy;
    });
  }, []);

  const addChild = useCallback((parentId: NodeId, name?: string) => {
    const newNode: TreeNode = {
      id: `${parentId}-${Date.now()}`,
      name: name ?? 'New Node',
      hasChildren: false,
      children: [],
    };
    setTree((prev) => insertChild(prev, parentId, newNode));
  }, []);

  const renameNode = useCallback((id: NodeId, name: string) => {
    setTree((prev) => updateNode(prev, id, (n) => ({ ...n, name })));
  }, []);

  const deleteNodeCb = useCallback((id: NodeId) => {
    setTree((prev) => removeNode(prev, id));
  }, []);

  const startEditing = useCallback((id: NodeId) => setEditingId(id), []);
  const stopEditing = useCallback(() => setEditingId(null), []);

  const moveAsSibling = useCallback((fromId: NodeId, toId: NodeId) => {
    setTree((prev) => moveSiblingUtil(prev, fromId, toId));
  }, []);

  const moveAsChild = useCallback((fromId: NodeId, parentId: NodeId) => {
    setTree((prev) => moveChildUtil(prev, fromId, parentId));
  }, []);

  return {
    tree,
    setTree,
    toggleExpand,
    addChild,
    renameNode,
    deleteNode: deleteNodeCb,
    editingId,
    startEditing,
    stopEditing,
    moveAsSibling,
    moveAsChild,
    expandedIds,
  };
}
