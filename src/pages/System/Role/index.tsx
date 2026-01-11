import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Divider, Form, Input, Popconfirm, Select, Table, Tooltip, message, type FormProps } from 'antd'
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusCircleOutlined, ToolOutlined } from '@ant-design/icons'
import { delRole, getRolesByPage } from "@/api";
import FormDialog from "./FormDialog";
import PowerDialog from "./PowerDialog";
import { useSystemStore } from "@/stores";

type FormQuery = {
	title?: string;
	conditions?: number;
};
interface PowerType {
	menuId: number
	powers: number[]
}
export type TableType = {
	id: number;
	title: string;
	desc: string;
	sorts: number;
	conditions: number;
	menuAndPowers?: PowerType[];
	serial?: number;
}
type PageState = {
	pageNum: number
	pageSize: number
	total: number
}

const Role: React.FC = () => {
	const [form] = Form.useForm()

	const [list, setList] = useState<TableType[]>([])
	const [query, setQuery] = useState<FormQuery>({})
	const [page, setPage] = useState<PageState>({
		pageNum: 1,
		pageSize: 10,
		total: 0
	})
	const [open, setOpen] = useState(false)
	const modeRef = useRef<'add' | 'edit' | 'view'>('add')
	const currentRow = useRef<TableType | null>(null)
	const [openPower, setOpenPower] = useState(false)
	const [messageApi, handler] = message.useMessage()
	const { fetchUsersContent } = useSystemStore()

	// 查询
	const handleSearch: FormProps<FormQuery>['onFinish'] = (value) => {
		setQuery(value)
		setPage((p) => ({ ...p, pageNum: 1 }))
	}

	// 重置
	const handleReset = () => {
		form.resetFields()
		setQuery({})
		setPage((p) => ({ ...p, pageNum: 1 }))
	}

	// 分页列表
	const fetchList = useCallback(async () => {
		const res = await getRolesByPage({
			...query,
			pageNum: page.pageNum,
			pageSize: page.pageSize
		})
		setList(
			res.data.list.map((item: TableType, index: number) => ({ ...item, serial: index + 1 }))
		)
		setPage((p) => ({ ...p, total: res.data.total }))
	}, [query, page.pageNum, page.pageSize])

	useEffect(() => {
		fetchList()
	}, [fetchList])

	// 打开弹窗
	const openDialog = (mode: 'add' | 'edit' | 'view', record?: TableType | null) => {
		modeRef.current = mode
		currentRow.current = record || null
		setOpen(true)
	}

	// 删除
	const handleDelete = useCallback(async (record: TableType) => {
		const res = await delRole({ id: record.id })
		if (res.status === 200) {
			messageApi.success('删除成功')
			fetchList()
			await fetchUsersContent(true)
		}
	}, [fetchList, messageApi, fetchUsersContent])

	// 给角色分配权限
	const handleAssignRole = (record: TableType) => {
		currentRow.current = record
		setOpenPower(true)
	}
	const tableColumns = useMemo(() => [
		{ title: '序号', dataIndex: 'serial', key: 'serial' },
		{ title: '角色名', dataIndex: 'title', key: 'title' },
		{ title: '描述', dataIndex: 'desc', key: 'desc' },
		{ title: '排序', dataIndex: 'sorts', key: 'sorts' },
		{
			title: '状态', dataIndex: 'conditions', key: 'conditions', render: (v: number) => v === 1 ? (
				<span style={{ color: 'green' }}>启用</span>) : (<span style={{ color: 'red' }}>禁用</span>)
		},
		{
			title: '操作',
			dataIndex: 'operation',
			width: 200,
			key: 'operation',

			render: (_: null, record: TableType) => {
				return (
					<>
						<Tooltip placement="top" title="查看">
							<EyeOutlined className="table-btn green" onClick={() => openDialog('view', record)} />
						</Tooltip>
						<Divider orientation="vertical" />
						<Tooltip placement="top" title="编辑">
							<EditOutlined className="table-btn blue" onClick={() => openDialog('edit', record)} />
						</Tooltip>
						<Divider orientation="vertical" />
						<Tooltip placement="top" title="分配角色">
							<ToolOutlined className="table-btn blue" onClick={() => handleAssignRole(record)} />
						</Tooltip>
						<Divider orientation="vertical" />
						<Popconfirm title="是否确定删除?" onConfirm={() => handleDelete(record)}>
							<DeleteOutlined className="table-btn red" />
						</Popconfirm>
					</>
				)
			}
		}
	], [handleDelete]
	)

	// 表单提交成功
	const handleFormSuccess = useCallback(async () => {
		setOpen(false)
		fetchList()
		await fetchUsersContent(true)
	}, [fetchList, fetchUsersContent])

	// 角色分配权限成功
	const handlePowerSuccess = useCallback(async () => {
		setOpenPower(false)
		fetchList()
		await fetchUsersContent(true)
	}, [fetchList, fetchUsersContent])

	return (
		<div>
			{handler}
			<header className="flex items-center mb-[12px]">
				<Button type="primary" icon={<PlusCircleOutlined />} onClick={() => openDialog('add')} >添加角色</Button>
				<div className="ml-[16px]">
					<Form layout="inline" form={form} onFinish={handleSearch}>
						<Form.Item<FormQuery> name="title">
							<Input placeholder="请输入角色名" />
						</Form.Item>
						<Form.Item<FormQuery> name="conditions">
							<Select allowClear placeholder="请选择状态" style={{ width: 160 }}
								options={[
									{ label: '启用', value: 1 },
									{ label: '禁用', value: -1 },
								]}
							/>
						</Form.Item>
						<Form.Item>
							<Button type="primary" htmlType="submit">搜索</Button>
						</Form.Item>
						<Form.Item>
							<Button htmlType="button" onClick={handleReset}>重置</Button>
						</Form.Item>
					</Form>
				</div>
			</header>
			<main>
				<Table rowKey={'id'} columns={tableColumns} dataSource={list}
					pagination={{
						current: page.pageNum,
						pageSize: page.pageSize,
						total: page.total,
						showQuickJumper: true,
						showTotal: (t) => `共 ${t} 条`,
						onChange: (pageNum, pageSize) => setPage({ ...page, pageNum, pageSize })
					}}
				/>
			</main>
			{/* 表单弹窗 */}
			<FormDialog open={open} mode={modeRef.current} data={currentRow.current} onClose={() => setOpen(false)} onSuccess={handleFormSuccess} />
			{/* 角色分配权限 */}
			<PowerDialog open={openPower} onClose={() => setOpenPower(false)} data={currentRow.current} onSuccess={handlePowerSuccess} />
		</div>
	)
};

export default Role;
