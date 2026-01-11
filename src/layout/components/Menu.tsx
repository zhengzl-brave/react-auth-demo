import React, { useMemo } from 'react';
import { Layout, Menu, type MenuProps } from 'antd';
import ImgLogo from '@/assets/imgs/logo.png'
import { useAppStore, useSystemStore } from '@/stores'
import { buildMenuTree } from '@/layout/helper'
import { useNavigate } from 'react-router-dom';
const { Sider } = Layout;
type MenuItem = Required<MenuProps>['items'][number];


const LeftMenu: React.FC = () => {
	const { collapsed } = useAppStore()
	const navigate = useNavigate()
	const { menus } = useSystemStore()

	const menuItems = useMemo(() => {
		if (menus.length === 0) return [];
		// 构建菜单树结构
		const menuTree = buildMenuTree(menus)
		// antd menus 格式
		const antdItems = menuTree.map(item => ({
			key: item.key,
			label: item.label,
			icon: item.icon,
			children: item.children,
		})) as MenuItem[];
		console.log(antdItems)
		return antdItems
	}, [menus])

	// 菜单点击
	const handleSelect: MenuProps['onSelect'] = (e) => {
		navigate(e.key)
	}

	return (
		<Sider trigger={null} width={256} collapsible collapsed={collapsed}>
			<div className='flex items-center justify-center gap-[6px] !p-[10px]'>
				<img src={ImgLogo} alt="react" className='w-[54px] h-[54px]' />
				{!collapsed && <span className='text-2xl text-[#fff] font-bold'>React-Admin</span>}
			</div>
			<Menu
				theme="dark"
				mode="inline"
				items={menuItems}
				onSelect={handleSelect}
			/>
		</Sider>
	)
}

export default LeftMenu
