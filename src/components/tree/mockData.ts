import type { TreeNode } from './types';

export const initialTreeData: TreeNode[] = [
  {
    id: "1",
    name: "Level A",
    hasChildren: true,
    children: [
      {
        id: "1-1",
        name: "Level B",
        hasChildren: true,
        children: [
          {
            id: "1-1-1",
            name: "Level C",
            hasChildren: true,
            children: [
              {
                id: "1-1-1-1",
                name: "Level D",
                hasChildren: false,
              },
            ],
          },
          {
            id: "1-1-2",
            name: "Level C",
            hasChildren: false,
          },
        ],
      },
      {
        id: "1-2",
        name: "Level B",
        hasChildren: false,
      },
    ],
  },
  {
    id: "2",
    name: "Level A",
    hasChildren: true,
    children: [
      {
        id: "2-1",
        name: "Level B",
        hasChildren: false,
      },
    ],
  },
];

let counter = 1000;
export function generateChildrenFor(id: string, count = 3): TreeNode[] {
  return new Array(count).fill(0).map((_, i) => ({
    id: `${id}-child-${counter++}-${i}`,
    name: `Level ${String.fromCharCode(65 + (i % 4))}`,
    hasChildren: Math.random() > 0.6,
  }));
}
