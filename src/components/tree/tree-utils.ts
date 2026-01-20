import type { TreeData, TreeNode, NodeId } from './types';

export function cloneTree<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

export function findNodeAndParent(
  tree: TreeData,
  id: NodeId
): { parent: TreeNode | null; index: number; node: TreeNode | null; parentChildren: TreeNode[] | null } {
  const stack: Array<{ parent: TreeNode | null; list: TreeNode[] }> = [{ parent: null, list: tree }];
  while (stack.length) {
    const { parent, list } = stack.pop()!;
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      if (n.id === id) return { parent, index: i, node: n, parentChildren: list };
      if (n.children && n.children.length) stack.push({ parent: n, list: n.children });
    }
  }
  return { parent: null, index: -1, node: null, parentChildren: null };
}

export function updateNode(tree: TreeData, id: NodeId, updater: (n: TreeNode) => TreeNode): TreeData {
  const copy = cloneTree(tree);
  const { parentChildren, index, node } = findNodeAndParent(copy, id);
  if (!parentChildren || index < 0 || !node) return copy;
  parentChildren[index] = updater(node);
  return copy;
}

export function removeNode(tree: TreeData, id: NodeId): TreeData {
  const copy = cloneTree(tree);
  const { parentChildren, index } = findNodeAndParent(copy, id);
  if (!parentChildren || index < 0) return copy;
  parentChildren.splice(index, 1);
  return copy;
}

export function insertChild(tree: TreeData, parentId: NodeId, child: TreeNode): TreeData {
  const copy = cloneTree(tree);
  if (parentId === '__ROOT__') {
    copy.push(child);
    return copy;
  }
  const { node } = findNodeAndParent(copy, parentId);
  if (!node) return copy;
  if (!Array.isArray(node.children)) node.children = [];
  node.children.push(child);
  node.hasChildren = true;
  return copy;
}

export function moveAsSibling(tree: TreeData, fromId: NodeId, toId: NodeId): TreeData {
  if (fromId === toId) return tree;
  const copy = cloneTree(tree);
  const src = findNodeAndParent(copy, fromId);
  const dst = findNodeAndParent(copy, toId);
  if (!src.parentChildren || !dst.parentChildren) return copy;
  const [moved] = src.parentChildren.splice(src.index, 1);
  let toIndex = dst.parentChildren.findIndex((n) => n.id === toId);
  if (toIndex < 0) return copy;
  // place before target by default
  if (src.parentChildren === dst.parentChildren && src.index < toIndex) toIndex--;
  dst.parentChildren.splice(toIndex, 0, moved);
  return copy;
}

export function moveAsChild(tree: TreeData, fromId: NodeId, newParentId: NodeId): TreeData {
  if (fromId === newParentId) return tree;
  const copy = cloneTree(tree);
  const src = findNodeAndParent(copy, fromId);
  if (!src.parentChildren) return copy;
  const [moved] = src.parentChildren.splice(src.index, 1);
  const { node: parent } = findNodeAndParent(copy, newParentId);
  if (!parent) return copy;
  if (!Array.isArray(parent.children)) parent.children = [];
  // prevent moving into its own descendant
  if (isDescendant(moved, newParentId)) {
    // put it back
    src.parentChildren.splice(src.index, 0, moved);
    return copy;
  }
  parent.children.push(moved);
  parent.hasChildren = true;
  return copy;
}

function isDescendant(node: TreeNode, possibleDescendantId: NodeId): boolean {
  const stack: TreeNode[] = [node];
  while (stack.length) {
    const n = stack.pop()!;
    if (n.id === possibleDescendantId) return true;
    if (n.children) stack.push(...n.children);
  }
  return false;
}
