import React from 'react';
import { TreeView } from './components/tree/TreeView';
import { useTreeState } from './components/tree/useTreeState';
import { initialTreeData } from './components/tree/mockData';
import './components/tree/tree.css';

export default function App() {
  const {
    tree,
    toggleExpand,
    addChild,
    renameNode,
    deleteNode,
    moveAsSibling,
    moveAsChild,
    editingId,
    startEditing,
    stopEditing,
    expandedIds,
  } = useTreeState(initialTreeData);

  return (
    <div className="container">
      <div className="card">
        <h1>Tree View</h1>
        <TreeView
          data={tree}
          expandedIds={expandedIds}
          onToggle={toggleExpand}
          onAdd={addChild}
          onRename={(id, name) => { renameNode(id, name); stopEditing(); }}
          onDelete={deleteNode}
          onMoveSibling={moveAsSibling}
          onMoveChild={moveAsChild}
          editingId={editingId}
          onEditStart={startEditing}
          onEditCancel={stopEditing}
        />
      </div>
    </div>
  );
}
