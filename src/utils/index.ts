/**
 * 清除一个对象中那些属性为空值的属性
 * 0 算有效值
 * @param {Object} obj  待处理的对象
 * **/
export const clearEmptyField = <T>(obj: T): T => {
	const temp: any = { ...obj };
	for (const key in temp) {
		if (Object.prototype.hasOwnProperty.call(temp, key)) {
			const value = temp[key];
			if (value === null || value === undefined || value === '') {
				delete temp[key];
			}
		}
	}
	return temp as T;
};


export interface MenuItem {
	id: number
	title: string
	icon: string
	url: string
	parent: number | null
	desc: string
	sorts: number
	conditions: number
}

export interface MenuTreeItem extends MenuItem {
	children: MenuTreeItem[],
	key: number

}

// 构建菜单树结构
export const buildMenuTree = (list: MenuItem[]): MenuTreeItem[] => {
	const map = new Map<number, MenuTreeItem>()
	// 注意，这里不标记类型它默认是 never[] 则没法往这里push任何东西
	const tree: MenuTreeItem[] = []

	list.forEach(item => {
		map.set(item.id, {
			...item,
			key: item.id,
			children: []
		})
	})

	list.forEach(item => {
		const node = map.get(item.id)!

		if (item.parent == null) {
			tree.push(node)
		} else {
			const parentNode = map.get(item.parent)
			parentNode?.children.push(node)
		}
	})

	return tree
}

/**
 * 字符串加密
 * 简单的加密方法
 * @param code - 待处理的字符串
 */
export const compile = (code: string): string => {
  let c = String.fromCharCode(code.charCodeAt(0) + code.length);
  for (let i = 1; i < code.length; i++) {
    c += String.fromCharCode(code.charCodeAt(i) + code.charCodeAt(i - 1));
  }
  return c;
}


/**
 * 字符串解密
 * 对应上面的字符串加密方法
 * @param code - 待处理的字符串
 */
export const uncompile = (code: string): string => {
  let c = String.fromCharCode(code.charCodeAt(0) - code.length);
  for (let i = 1; i < code.length; i++) {
    c += String.fromCharCode(code.charCodeAt(i) - c.charCodeAt(i - 1));
  }
  return c;
}
