import React from 'react';
import { Layout, theme } from 'antd';
import HeaderComp from './components/Header';
import FooterComp from './components/Footer';
import MenuComp from './components/Menu';
import BreadComp from './components/Bread';
import { useOutlet } from 'react-router-dom';

const { Header, Content, Footer } = Layout;

const BaseLayout: React.FC = () => {
	const {
		token: { colorBgContainer, borderRadiusLG },
	} = theme.useToken();
	const outlet = useOutlet()

	return (
		<Layout className='h-[100%]'>
			{/* 菜单组件 */}
			<MenuComp />
			<Layout>
				{/* 导航组件 */}
				<Header style={{ padding: 0, background: colorBgContainer }}>
					<HeaderComp />
				</Header>
				{/* 面包屑 */}
				<BreadComp  />
				{/* 内容区域 */}
				<Content className='layout-content' style={{ background: colorBgContainer, borderRadius: borderRadiusLG }}>
					{outlet}
				</Content>
				{/* 底部 */}
				<Footer className='h-[48px] !flex items-center justify-center'>
					<FooterComp />
				</Footer>
			</Layout>
		</Layout>
	);
};

export default BaseLayout;
