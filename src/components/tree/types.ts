export type TreeNode = {
  id: string;
  name: string;
  hasChildren?: boolean;
  children?: TreeNode[];
};

export type NodeId = string;
export type TreeData = TreeNode[];
