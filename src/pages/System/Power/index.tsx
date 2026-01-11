import { Button, Table, Tooltip, Tree, Divider, Popconfirm, message } from "antd"
import type React from "react"
import CardWrap from "@/components/CardWrap"
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusCircleOutlined } from "@ant-design/icons"
import { useSystemStore } from "@/stores"
import { buildMenuTree, type MenuItem } from "@/utils"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { delPower, getPowerDataByMenuId } from "@/api"
import FormDialog from "./FormDialog"

export interface TableType {
	id: number
	menu: number
	title: string
	code: string
	desc: string
	sorts: number
	conditions: number
}

const Power: React.FC = () => {
	const { menus } = useSystemStore()
	const [menuId, setMenuId] = useState<number | null>(null)
	const [list, setList] = useState<TableType[]>([])
	const [open, setOpen] = useState(false)

	const modeRef = useRef<'add' | 'edit' | 'view'>('add')
	const curRow = useRef<TableType | null>(null)

	const { fetchUsersContent } = useSystemStore()

	const [messageApi, handler] = message.useMessage()

	// Tree 数据只在 menus 变化时计算
	const treeData = useMemo(() => {
		return buildMenuTree(menus as unknown as MenuItem[])
	}, [menus])

	// 获取权限列表
	const fetchList = useCallback(async () => {
		if (!menuId) return
		const res = await getPowerDataByMenuId({ menuId })
		if (res.status === 200) {
			setList(res.data.map((item: TableType, index: number) => ({
				...item,
				serial: index + 1
			})))
		}
	}, [menuId])

	useEffect(() => {
		fetchList()
	}, [fetchList])

	// 打开弹窗
	const openDialog = useCallback((mode: 'add' | 'edit' | 'view', record: TableType | null) => {
		modeRef.current = mode
		curRow.current = record
		setOpen(true)
	}, [])

	// 关闭弹窗
	const handleClose = useCallback(() => {
		setOpen(false)
	}, [])

	const handleSuccess = useCallback(async (cb?:() => void) => {
		setOpen(false)
		fetchList()
		cb?.()
		await fetchUsersContent(true)
	}, [fetchList, fetchUsersContent])

	// 点击左侧菜单
	const handleSelect = useCallback((selectedKeys: React.Key[]) => {
		setMenuId(selectedKeys[0] as number)
	}, [])

	const handleDelete = useCallback(async (record: TableType) => {
		const res = await delPower({ id: record.id })
		if (res.status === 200) {
			messageApi.success('删除成功')
			fetchList()
			await fetchUsersContent(true)
		}
	}, [fetchList, messageApi, fetchUsersContent])

	const columns = useMemo(() => [
		{ title: '序号', dataIndex: 'serial', key: 'serial' },
		{ title: '权限名称', dataIndex: 'title', key: 'title' },
		{ title: 'Code', dataIndex: 'code', key: 'code' },
		{ title: '描述', dataIndex: 'desc', key: 'desc' },
		{
			title: '状态',
			dataIndex: 'conditions',
			key: 'conditions',
			render: (v: number) => v === 1
				? <span style={{ color: 'green' }}>启用</span>
				: <span style={{ color: 'red' }}>禁用</span>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			key: 'operation',
			render: (_: null, record: TableType) => (
				<>
					<Tooltip title="查看">
						<EyeOutlined className="table-btn green" onClick={() => openDialog('view', record)} />
					</Tooltip>
					<Divider orientation="vertical" />
					<Tooltip title="编辑">
						<EditOutlined className="table-btn blue" onClick={() => openDialog('edit', record)} />
					</Tooltip>
					<Divider orientation="vertical" />
					<Popconfirm title="是否确定删除?" onConfirm={() => handleDelete(record)}>
						<DeleteOutlined className="table-btn red" />
					</Popconfirm>
				</>
			)
		}
	], [handleDelete, openDialog])

	return (
		<div className="flex gap-4 h-full">
			{handler}

			<div className="w-64 h-full">
				<CardWrap title="目录结构">
					<Tree treeData={treeData} onSelect={handleSelect} />
				</CardWrap>
			</div>

			<div className="flex-1 min-w-0">
				<CardWrap title={
					<Button type="primary" icon={<PlusCircleOutlined />} onClick={() => openDialog('add', null)}>
						添加权限
					</Button>
				}>
					<Table<TableType>
						columns={columns}
						dataSource={list}
						rowKey={record => record.id}
					/>
				</CardWrap>
			</div>

			<FormDialog
				open={open}
				onClose={handleClose}
				menuId={menuId!}
				mode={modeRef.current}
				data={curRow.current}
				onSuccess={handleSuccess}
			/>
		</div>
	)
}

export default Power
