import CardWrap from "@/components/CardWrap";
import { useSystemStore } from "@/stores";
import { type MenuItem, buildMenuTree } from "@/utils";
import { EditOutlined, EyeOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { Button, Divider, Table, Tooltip, Tree } from "antd";
import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import Icon from "@/components/Icon";
import FormDialog from './FormDialog'

const Menu: React.FC = () => {
	const { menus, fetchStoreMenus } = useSystemStore()

	const [menuId, setMenuId] = useState<number | null>(null)
	const treeOutRef = useRef<HTMLDivElement>(null);
	const modeRef = useRef<'add' | 'edit' | 'view'>('add')
	const curRow = useRef<MenuItem | null>(null)
	const [open, setOpen] = useState(false)

	// 构建菜单树
	const treeData = useMemo(() => buildMenuTree(menus as MenuItem[]), [menus])

	const columns = [
		{ title: '序号', dataIndex: 'serial', key: 'serial' },
		{ title: '图标', dataIndex: 'icon', key: 'icon', render: (v: string) => <Icon type={v} /> },
		{ title: '菜单名称', dataIndex: 'title', key: 'title' },
		{ title: '路径', dataIndex: 'url', key: 'url' },
		{ title: '描述', dataIndex: 'desc', key: 'desc' },
		{ title: '父级', dataIndex: 'parent', key: 'parent', render: (v: number) => getNameById(v) },
		{
			title: '状态', dataIndex: 'conditions', key: 'conditions', render: (v: number) => v === 1 ? <span style={{ color: 'green' }}>启用</span> :
				<span style={{ color: 'red' }}>禁用</span>
		},
		{
			title: '操作', dataIndex: 'operation', key: 'operation', render: (_: null, record: MenuItem) => {
				return (<>
					<Tooltip placement="top" title="查看">
						<EyeOutlined className="table-btn green" onClick={() => openDialog('view', record)} />
					</Tooltip>
					<Divider orientation="vertical" />
					<Tooltip placement="top" title="编辑" >
						<EditOutlined className="table-btn blue" onClick={() => openDialog('edit', record)} />
					</Tooltip>
				</>)
			}
		},
	]

	// 打开弹窗
	const openDialog = (mode: 'add' | 'edit' | 'view', record: MenuItem | null ) => {
		console.log('record', record);
		modeRef.current = mode
		curRow.current = record
		setOpen(true)
	}

	// 关闭弹窗
	const handleClose = useCallback(() => {
		setOpen(false)
	}, [])

	// 提交表单成功后
	const handleSuccess = useCallback(async() => {
		// 调菜单数据并存储
		await fetchStoreMenus()
		setOpen(false)
	}, [fetchStoreMenus])

	// 菜单点击
	const handleSelect = (selectedKeys: React.Key[]) => {
		console.log('selected', selectedKeys);
		setMenuId(selectedKeys[0] as number)
	}

	// 根据 id 获取名称，用户表格 "父级" 展示
	const getNameById = (id: number) => {
		return menus.find((item: MenuItem) => item.id === id)?.title
	}

	// 表格数据
	const tableData = useMemo(() => {
		return menus.filter((item: MenuItem) => item.parent === (Number(menuId) || null)).map((item, index: number) => ({
			...item, serial: index + 1
		}))
	}, [menuId, menus])

	// 点击菜单外部则认为 parent 为 null
	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (treeOutRef.current && !treeOutRef.current.contains(e.target as Node)) {
				setMenuId(null);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	return (
		<div className="flex h-full gap-4">
			<div className="h-full w-64" >
				<CardWrap title="目录结构">
					<div ref={treeOutRef}>
						<Tree treeData={treeData} onSelect={handleSelect} ></Tree>
					</div>
				</CardWrap>
			</div>
			<div className="flex-1 h-full min-w-0">
				<CardWrap title={
					<Button type="primary" icon={<PlusCircleOutlined />} onClick={() => openDialog('add', null)}>添加子菜单</Button>
				}>
					<Table columns={columns} dataSource={tableData} rowKey="id" />
				</CardWrap>
			</div>
			<FormDialog open={open} onClose={handleClose} onSuccess={handleSuccess}  mode={modeRef.current} menuId={menuId}
			data={curRow.current}
			/>
		</div>
	)
};

export default Menu;
