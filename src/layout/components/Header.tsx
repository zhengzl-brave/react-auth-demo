import React, { useState } from 'react';
import {
	MenuFoldOutlined,
	MenuUnfoldOutlined,
	FullscreenOutlined,
	FullscreenExitOutlined,
	SmileOutlined,
} from '@ant-design/icons';
import { Button, Tooltip } from 'antd';
import { useAppStore } from '@/stores'

const Header: React.FC = () => {
	const { collapsed, toggleCollapsed } = useAppStore()
	const [fullscreen, setFullscreen] = useState(false)
	return (
		<div style={{ display: 'flex', alignItems: 'center', justifyContent: "space-between" }}>

			<div role='left'>
				<Button
					type="text"
					icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
					onClick={() => toggleCollapsed(!collapsed) }
					className='common-icon'
				/>
			</div>
			<div role='right' className='flex items-center'>
				<Tooltip placement='top' title={fullscreen ? '退出全屏' : '全屏'}>
					<Button type='text' icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />} onClick={() => setFullscreen(!fullscreen)} className='common-icon' />
				</Tooltip>
				<div className='flex items-center !pr-[16px]'>
					<Button type='text' icon={<SmileOutlined />} style={{ fontSize: '20px' }} />
					<span>admin</span>
				</div>
			</div>
		</div>
	)
}

export default Header
