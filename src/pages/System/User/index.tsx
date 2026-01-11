import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react'
import {
	Button,
	Divider,
	Form,
	Input,
	Popconfirm,
	Select,
	Table,
	Tooltip,
	message,
	type FormProps,
} from 'antd'
import {
	DeleteOutlined,
	EditOutlined,
	EyeOutlined,
	PlusCircleOutlined,
	ToolOutlined,
} from '@ant-design/icons'
import { getUserList, deleteUser } from '@/api'
import FormDialog from './FormDialog'
import RoleDilag from './RoleDialog'
import { useAntdTableAutoHeight } from '@/hooks/useAntdTableAutoHeight'

type QueryForm = {
	username?: string
	conditions?: number
}

export type TableType = {
	id: number
	username: string
	password?: string
	phone: string
	email: string
	desc: string
	conditions: number
	roles?: number[]
}

type PageState = {
	pageNum: number
	pageSize: number
	total: number
}

const User: React.FC = () => {
	const [form] = Form.useForm()
	const [messageApi, holder] = message.useMessage()

	const [list, setList] = useState<TableType[]>([])
	const [query, setQuery] = useState<QueryForm>({})
	const [page, setPage] = useState<PageState>({
		pageNum: 1,
		pageSize: 10,
		total: 0,
	})

	const [dialogVisible, setDialogVisible] = useState(false)
	const [currentRow, setCurrentRow] = useState<TableType | null>(null)
	const [dialogMode, setDialogMode] = useState<'add' | 'edit' | 'view'>('add')

	const [roleVisible, setRoleVisible] = useState(false)
	const headerRef = useRef<HTMLElement>(null)

	// 表格高度自适应
	const tableHeight = useAntdTableAutoHeight({
		containerSelector: '.layout-content',
		headerRef: headerRef as React.RefObject<HTMLElement>,
		offset: 32,
	})


	// 分页列表
	const fetchList = useCallback(async () => {
		const res = await getUserList({
			...query,
			pageNum: page.pageNum,
			pageSize: page.pageSize,
		})

		setList(
			res.data.list.map((item: TableType, index: number) => ({
				...item,
				serial: index + 1,
			})),
		)
		setPage((p) => ({ ...p, total: res.data.total }))
	}, [query, page.pageNum, page.pageSize])

	useEffect(() => {
		fetchList()
	}, [fetchList])

	// 搜索
	const handleSearch: FormProps<QueryForm>['onFinish'] = (values) => {
		setQuery(values)
		setPage((p) => ({ ...p, pageNum: 1 }))
	}

	// 重置
	const handleReset = () => {
		form.resetFields()
		setQuery({})
		setPage((p) => ({ ...p, pageNum: 1 }))
	}

	// 打开表单弹窗
	const openDialog = (
		mode: 'add' | 'edit' | 'view',
		record?: TableType,
	) => {
		setDialogMode(mode)
		setCurrentRow(record || null)
		setDialogVisible(true)
	}

	// 打开角色弹窗
	const openRole = (record: TableType) => {
		setRoleVisible(true)
		setCurrentRow(record)
	}

	// 删除
	const handleDelete = useCallback(async (record: TableType) => {
		console.log('delete', record)
		const res = await deleteUser({ id: record.id })
		if (res.status === 200) {
			messageApi.success('删除成功')
			fetchList()
		}
	}, [fetchList, messageApi])

	const columns = useMemo(
		() => [
			{ title: '序号', dataIndex: 'serial', width: 80 },
			{ title: '用户名', dataIndex: 'username' },
			{ title: '电话', dataIndex: 'phone' },
			{ title: '邮箱', dataIndex: 'email' },
			{ title: '描述', dataIndex: 'desc' },
			{
				title: '状态',
				dataIndex: 'conditions',
				render: (v: number) =>
					v === 1 ? (
						<span style={{ color: 'green' }}>启用</span>
					) : (
						<span style={{ color: 'red' }}>禁用</span>
					),
			},
			{
				title: '操作',
				width: 220,
				render: (_: any, record: TableType) => (
					<>
						<Tooltip title="查看">
							<EyeOutlined
								className="table-btn green"
								onClick={() => openDialog('view', record)}
							/>
						</Tooltip>
						<Divider orientation="vertical" />
						<Tooltip title="编辑">
							<EditOutlined
								className="table-btn blue"
								onClick={() => openDialog('edit', record)}
							/>
						</Tooltip>
						<Divider orientation="vertical" />
						<Tooltip title="分配角色">
							<ToolOutlined className="table-btn blue" onClick={() => openRole(record)} />
						</Tooltip>
						<Divider orientation="vertical" />
						<Popconfirm
							title="是否确定删除？"
							onConfirm={() => handleDelete(record)}
						>
							<DeleteOutlined className="table-btn red" />
						</Popconfirm>
					</>
				),
			},
		],
		[handleDelete],
	)

	return (
		<div>
			{holder}

			<header className="flex items-center mb-[12px]" ref={headerRef}>
				<Button
					type="primary"
					icon={<PlusCircleOutlined />}
					onClick={() => openDialog('add')}
				>
					添加用户
				</Button>

				<div className="ml-[16px]">
					<Form layout="inline" form={form} onFinish={handleSearch}>
						<Form.Item name="username">
							<Input placeholder="请输入用户名" />
						</Form.Item>
						<Form.Item name="conditions">
							<Select
								allowClear
								placeholder="请选择状态"
								style={{ width: 160 }}
								options={[
									{ label: '启用', value: 1 },
									{ label: '禁用', value: -1 },
								]}
							/>
						</Form.Item>
						<Form.Item>
							<Button type="primary" htmlType="submit">
								搜索
							</Button>
						</Form.Item>
						<Form.Item>
							<Button onClick={handleReset}>重置</Button>
						</Form.Item>
					</Form>
				</div>
			</header>

			<Table
				rowKey="id"
				columns={columns}
				dataSource={list}
				pagination={{
					current: page.pageNum,
					pageSize: page.pageSize,
					total: page.total,
					showQuickJumper: true,
					showTotal: (t) => `共 ${t} 条`,
					onChange: (pageNum, pageSize) =>
						setPage({ ...page, pageNum, pageSize }),
				}}
				scroll={{ y: tableHeight }}
			/>

			{/* 表单弹窗 */}
			<FormDialog
				open={dialogVisible}
				mode={dialogMode}
				data={currentRow}
				onClose={() => setDialogVisible(false)}
				onSuccess={() => {
					setDialogVisible(false)
					fetchList()
				}}
			/>
			{/* 角色分配弹窗 */}
			<RoleDilag open={roleVisible} onClose={() => setRoleVisible(false)} data={currentRow} onSuccess={() => {
				setRoleVisible(false)
				fetchList()
			}} />
		</div>
	)
}

export default User
