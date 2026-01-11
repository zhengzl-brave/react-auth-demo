export interface TMenu {
	id: number
	title: string
	icon: string
	url: string
	parent: number | null
	desc: string
	sorts: number
	conditions: number
}

export interface MenuAndPower {
	menuId: number // 菜单id
	powers: number[] // 该菜单拥有的所有权限ID
}

export interface TRole {
	id: number
	title: string
	desc: string
	sorts: number
	conditions: number
	menuAndPowers: MenuAndPower[] // 添加时候可以不分配菜单和权限
}

export interface TPower {
	id: number
	menu: number // 所属菜单
	title: string
	code: string // CODE
	desc: string
	sorts: number
	conditions: number
}

export interface TUser {
	id: number
	username: string
	password: string
	phone: string
	email: string
	desc: string
	conditions: number
	roles: number[] // 该用户拥有的所有角色ID
}
