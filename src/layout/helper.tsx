import type { ReactNode } from 'react';
import Icon from '@/components/Icon'

export interface IMenu {
  id: number;
  title: string;
  icon: string;
  url: string;
  parent: number | null;
  desc: string;
  sorts: number;
  conditions: number;
}

// 定义转换后的菜单项类型
export interface FormattedMenuItem {
  key: string;
  label?: string;
  icon?: ReactNode;
  children?: FormattedMenuItem[];
  url?: string;
  original?: IMenu;
}

export function buildMenuTree(menus: IMenu[]): FormattedMenuItem[] {
  // 创建一个映射，用于快速查找菜单项
  const menuMap = new Map<number, FormattedMenuItem & { original: IMenu }>();
  const tree: FormattedMenuItem[] = [];

  // 第一遍：创建所有菜单项的格式化版本
  menus.forEach(menu => {
    const formattedItem: FormattedMenuItem & { original: IMenu } = {
      key: menu.url,
      label: menu.title,
      url: menu.url,
      original: menu,
    };

    // 如果有图标，创建 Icon 组件
    if (menu.icon) {
      formattedItem.icon = <Icon type={menu.icon} />
    }

    menuMap.set(menu.id, formattedItem);
  });

  // 第二遍：构建树形结构
  menus.forEach(menu => {
    const menuItem = menuMap.get(menu.id)!;

    if (menu.parent === null || menu.parent === undefined) {
      // 如果没有父级，则添加到根节点
      tree.push(menuItem);
    } else {
      // 如果有父级，则找到父级并添加到其children中
      const parent = menuMap.get(menu.parent);
      if (parent) {
        // 确保父节点有children数组
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(menuItem);
      } else {
        // 如果父级不存在，也添加到根节点
        tree.push(menuItem);
      }
    }
  });

  // 排序函数
  const sortTree = (nodes: FormattedMenuItem[]): FormattedMenuItem[] => {
    return nodes
      .sort((a, b) => (a.original?.sorts || 0) - (b.original?.sorts || 0))
      .map(node => {
        // 如果有子节点，递归处理
        if (node.children && node.children.length > 0) {
          const processedChildren = sortTree(node.children);
          return {
            ...node,
            children: processedChildren
          };
        } else {
          // 叶子节点：返回没有children属性的对象
          const result: FormattedMenuItem = {
            key: node.key,
            label: node.label,
            url: node.url,
            original: node.original,
          };

          if (node.icon) {
            result.icon = node.icon;
          }
          return result;
        }
      });
  };

  return sortTree(tree);
}
