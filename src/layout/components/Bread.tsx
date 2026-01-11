import type React from "react";
import { EnvironmentFilled } from "@ant-design/icons";
import { Breadcrumb } from 'antd';
import type { IMenu } from "../helper";
import { useLocation } from "react-router-dom";
import { useMemo } from "react";
import { useSystemStore } from "@/stores";

const Bread: React.FC = () => {
	const location = useLocation()
	const { menus } = useSystemStore()
	const breads = useMemo(() => {
		const currentPath = location.pathname
		const menuMap = new Map<number, IMenu>()
		const breadcrumbs: { key: number | string, title: string }[] = []
		// 构建快速查找映射
		menus.forEach(menu => {
			menuMap.set(menu.id, menu)
		})
		// 查找当前菜单
		const currentMenu = menus.find(menu => menu.url === currentPath)
		if(!currentMenu) return []
		// 向上收集面包屑
		let menu: IMenu | undefined = currentMenu
		while (menu) {
			breadcrumbs.unshift({
				key: menu.id,
				title: menu.title
			})
			menu = menu.parent !== null ? menuMap.get(menu.parent) : undefined
		}
		return breadcrumbs
	}, [location.pathname, menus])

	return (
		<div className='flex items-center gap-2 h-[40px] !pl-[16px]'>
			<EnvironmentFilled className='!text-[#22cc22]' />
			<Breadcrumb items={breads} />
		</div>
	)
}

export default Bread
