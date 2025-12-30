import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { type MenuProps } from "antd";

type MenuItem = Required<MenuProps>['items'][number];

interface MenuState {
	menus: MenuItem[];
	setMenus: (menus: MenuItem[]) => void
}

export const useMenuStore = create<MenuState>()(
	devtools((set) => ({
		menus: [],
		setMenus: (menus: MenuItem[]) => set({ menus })
	}),
	{ name: 'menuStore', enabled: process.env.NODE_ENV === 'development' })
)
