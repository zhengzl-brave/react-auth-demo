import { Button, Table, Tooltip, Tree, Divider, Popconfirm, message } from "antd";
import type React from "react";
import CardWrap from "@/components/CardWrap";
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { useSystemStore } from "@/stores";
import { buildMenuTree, type MenuItem } from "@/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { delPower, getPowerDataByMenuId } from "@/api";
import FormDialog from "./FormDialog";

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
	const treeData = buildMenuTree(menus as unknown as MenuItem[])
	const [menuId, setMenuId] = useState<number | null>(null)
	const [list, setList] = useState([])
	const [open, setOpen] = useState(false)
	const modeRef = useRef<'add' | 'edit' | 'view'>('add')
	const curRow = useRef<TableType | null>(null)
	const [messageApi, handler] = message.useMessage()

	const [count, setCount] = useState(0)

	const columns = [
		{ title: '序号', dataIndex: 'serial', key: 'serial' },
		{ title: '权限名称', dataIndex: 'title', key: 'title' },
		{ title: 'Code', dataIndex: 'code', key: 'code' },
		{ title: '描述', dataIndex: 'desc', key: 'desc' },
		{ title: '状态', dataIndex: 'conditions', key: 'conditions', render: (v: number) => v===1 ? (
			<span style={{ color: 'green' }}>启用</span>
		) : (<span style={{ color: 'red' }}>禁用</span>)},
		{ title: '操作', dataIndex: 'operation', key: 'operation', render: (_: null, record: TableType) => {
			return (<>
				<Tooltip placement="top" title="查看">
					<EyeOutlined className="table-btn green" onClick={() => openDialog('view', record)} />
				</Tooltip>
				<Divider orientation="vertical" />
				<Tooltip placement="top" title="编辑">
					<EditOutlined className="table-btn blue" onClick={() => openDialog('edit', record)} />
				</Tooltip>
				<Divider orientation="vertical" />
				<Popconfirm title="是否确定删除?" onConfirm={() => { handleDelete(record) }}>
					<DeleteOutlined className="table-btn red" />
				</Popconfirm>
			</>)
		} },
	]

	const openDialog = (mode: 'add' | 'edit' | 'view', record: TableType | null) => {
		modeRef.current = mode
		curRow.current = record
		setOpen(true)
	}
	const handleSelect = (selectedKeys: React.Key[]) => {
		console.log('selected', selectedKeys);
		setMenuId(selectedKeys[0] as number)
	}

	const handleDelete = async (record: TableType) => {
		const res = await delPower({ id: record.id })
		if(res.status === 200) {
			messageApi.success('删除成功')
			fetchList()
		}
	}

	const fetchList = useCallback(async () => {
		const res = await getPowerDataByMenuId({ menuId })
		if(res.status === 200) {
			setList(res.data.map((item: TableType, index: number) => ({...item, serial: index + 1 })))
		}
	}, [menuId])

	useEffect(() => {
		fetchList()
	}, [fetchList])
	return (
		<div className="flex gap-4 h-full">
			{ handler }
			<div className="w-64 h-full">
				<CardWrap title="目录结构">
					<Tree treeData={treeData} onSelect={handleSelect} />
				</CardWrap>
			</div>
			<div className="flex-1 min-w-0">
				<CardWrap title={
					<Button type="primary" icon={<PlusCircleOutlined />} onClick={() => openDialog('add', null)}>添加权限</Button>
				}>
					<Button onClick={() => setCount(count + 1)}>test</Button>
					<span>{count}</span>
					<Table<TableType> columns={columns} dataSource={list} rowKey={record => record.id} />
				</CardWrap>
			</div>
			<FormDialog open={open} onClose={() => setOpen(false)} menuId={menuId!} mode={modeRef.current} data={curRow.current} onSuccess={(cb?: any) => {
				setOpen(false)
				fetchList()
				if(cb) cb()
			}} />
		</div>
	)
};

export default Power;
