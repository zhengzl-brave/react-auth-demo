export interface UserBaseInfo {
	id?: number
	username: string
	password: string | number
	phone?: string
	email?: string
	desc?: string
	conditions?: number
}

export interface MenuAndPower {
  menuId: number // 菜单id
  powers: number[] // 该菜单拥有的所有权限ID
}

export interface BaseRoleInfo {
	id?: number
	title: string
	desc: string
	sorts: number
	conditions?: number
	menuAndPowers?: MenuAndPower[]
}

// 添加权限参数
export interface PowerParam {
  id?: number
  menu: number // 所属菜单
  title: string
  code: string // CODE
  desc: string
  sorts: number
  conditions: number
}

// 添加菜单参数
export interface MenuParam {
  id?: number;
  title: string;
  icon: string;
  url: string;
  parent: number | null;
  desc: string;
  sorts: number;
  conditions: number;
}
