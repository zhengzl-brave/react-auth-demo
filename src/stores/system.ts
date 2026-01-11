import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { TMenu, TRole, TPower, TUser, MenuAndPower } from "./types";
import request from '@/utils/request'
import { getMenusById, getPowerById, getRoleById } from "@/api";
import { compile } from "@/utils";


interface SystemState {
	menus: TMenu[];
	roles: TRole[];
	powers: TPower[];
	userinfo: TUser
	setStoreMenus: (menus: TMenu[]) => void;
	setStoreRoles: (roles: TRole[]) => void;
	setStorePowers: (powers: TPower[]) => void;
	setUserInfo: (userinfo: TUser) => void
	fetchStoreMenus: () => Promise<void>,
	setUserContent: ({ roles, powers, menus, userinfo }) => void
	fetchUsersContent: (enterUser: boolean) => Promise<void>
	setLogout: () => void
}

export const useSystemStore = create<SystemState>()(
	devtools((set, get) => ({
		menus: [],
		roles: [],
		powers: [],
		userinfo: {} as TUser,
		setStoreMenus: (menus: TMenu[]) => set({ menus }),
		setStoreRoles: (roles: TRole[]) => set({ roles }),
		setStorePowers: (powers: TPower[]) => set({ powers }),
		setUserInfo: (userinfo: TUser) => set({ userinfo }),
		// 重新获取菜单并赋值给 store
		fetchStoreMenus: async () => {
			const res = await request.get('/api/getmenus')
			set({ menus: res.data })
		},
		// 设置用户信息
		setUserContent: ({ roles, powers, menus, userinfo }) => {
			set({ roles, powers, menus, userinfo })
		},
		// 根据用户基本信息获取角色，菜单，权限并赋值 store 和 存储 sessionStorage
		fetchUsersContent: async (enterUser: boolean) => {
			let roles: TRole[] = []
			let powers: TPower[] = []
			let menus: TMenu[] = []
			const rolesId = enterUser ? get().roles.map(item => item.id) : get().userinfo.roles

			// 根据角色ID获取角色信息，角色信息中有该角色所拥有的菜单ID和权限ID
			const roleRes = await getRoleById({ id: rolesId })
			roles = roleRes.data.filter((item: TRole) => item.conditions === 1)
			// menuAndPowers：菜单id+权限id
			const menuAndPowers = roles.reduce((a, b) => [...a, ...b.menuAndPowers], [] as MenuAndPower[])
			// 根据菜单ID 获取菜单信息
			const menuRes = await getMenusById({ id: Array.from(new Set(menuAndPowers.map(item => item.menuId))) })
			menus = menuRes.data.filter((item: TMenu) => item.conditions === 1)

			// 根据权限ID 获取权限信息
			const powerRes = await getPowerById({
				id: Array.from(new Set(menuAndPowers.reduce((a, b: MenuAndPower) => [...a, ...b.powers], [] as number[])))
			})
			powers = powerRes.data.filter((item: TPower) => item.conditions === 1)

			set({ roles, powers, menus })

			sessionStorage.setItem('uerInfo', compile(JSON.stringify({
				baseUser: get().userinfo,
				menus,
				powers,
				roles
			})))
		},
		setLogout: () => set({ roles: [], powers: [], menus: [], userinfo: {} as TUser })
	}),
		{ name: 'menuStore', enabled: process.env.NODE_ENV === 'development' })
)
