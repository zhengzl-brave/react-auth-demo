import React, { useState, useEffect } from 'react';
import { Layout, theme } from 'antd';
import HeaderComp from './components/Header';
import FooterComp from './components/Footer';
import MenuComp from './components/Menu';
import BreadComp from './components/Bread';
import { useOutlet } from 'react-router-dom';
import request from '@/utils/request'
import type { IMenu } from './helper';

const { Header, Content, Footer } = Layout;

const BaseLayout: React.FC = () => {
	const {
		token: { colorBgContainer, borderRadiusLG },
	} = theme.useToken();
	const outlet = useOutlet()
	const [menus, setMenus] = useState<IMenu[]>([])

	const getMenus = async () => {
		const res = await request.get('/api/getmenus')
		setMenus(res.data)
	}

	useEffect(() => {
		getMenus()
	}, [])
	return (
		<Layout className='h-[100%]'>
			<MenuComp menus={menus} />
			<Layout>
				<Header style={{ padding: 0, background: colorBgContainer }}>
					<HeaderComp />
				</Header>

				<BreadComp menus={menus} />

				<Content className='layout-content' style={{ background: colorBgContainer, borderRadius: borderRadiusLG }}>
					{outlet}
				</Content>
				<Footer className='h-[48px] !flex items-center justify-center'>
					<FooterComp />
				</Footer>
			</Layout>
		</Layout>
	);
};

export default BaseLayout;
