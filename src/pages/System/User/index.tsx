import React, { useEffect, useState } from "react";
import { Button, Divider, Form, Input, Select, Table, Tooltip, type FormProps } from 'antd'
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusCircleOutlined, ToolOutlined } from '@ant-design/icons'
import { useDeepState } from "@/hooks/useDeepState";
import { getUserList } from '@/api'
import FormDialg from "./FormDialog";

type FieldType = {
	username?: string;
	conditions?: number;
};
type TableType = {
	id: number;
	username: string;
	password?: string;
	phone: string;
	email: string;
	desc: string;
	conditions: number;
	roles?: number[];
	serial?: number;
}
interface PageType {
	pageNum: number;
	pageSize: number;
	total: number;
}
const User: React.FC = () => {
	const [form] = Form.useForm()
	const [tableData, setTableData] = useState([])
	const [query, setQuery] = useState<FieldType>({})
	const [dialogVisible, setDialogVisible] = useState(false)
	const [page, setPage] = useDeepState<PageType>({
		pageNum: 1,
		pageSize: 2,
		total: 0
	})
	const handleSearch: FormProps<FieldType>['onFinish'] = (value) => {
		setPage({ pageNum: 1 })
		setQuery(value)
	}
	const handleReset = () => {
		form.resetFields()
		setPage({ pageNum: 1 })
		setQuery({})
	}
	const handleView = (record: TableType) => {
		console.log('view', record)
		setDialogVisible(true)
	}
	const handleEdit = (record: TableType) => {
		console.log('edit', record)
	}
	const handleDelete = (record: TableType) => {
		console.log('delete', record)
	}
	const handleAssignRole = (record: TableType) => {
		console.log('assign', record)
	}
	const tableColumns = [
		{ title: '序号', dataIndex: 'serial', key: 'serial' },
		{ title: '用户名', dataIndex: 'username', key: 'username' },
		{ title: '电话', dataIndex: 'phone', key: 'phone' },
		{ title: '邮箱', dataIndex: 'email', key: 'email' },
		{ title: '描述', dataIndex: 'desc', key: 'desc' },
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
				const operations = [
					{ icon: <EyeOutlined />, title: '查看', className: 'green', action: () => handleView(record) },
					{ icon: <EditOutlined />, title: '编辑', className: 'blue', action: () => handleEdit(record) },
					{ icon: <ToolOutlined />, title: '分配角色', className: 'blue', action: () => handleAssignRole(record) },
					{ icon: <DeleteOutlined />, title: '删除', className: 'red', action: () => handleDelete(record) },
				];

				return operations.map(({ icon, title, className, action }, index) => (
					<React.Fragment key={title}>
						{index > 0 && <Divider key={`line${index}`} orientation="vertical" />}
						<span
							className={`table-btn ${className}`}
							onClick={action}
							style={{ cursor: 'pointer' }}
						>
							<Tooltip placement="top" title={title}>
								{icon}
							</Tooltip>
						</span>
					</React.Fragment>
				));
			}
		}
	]

	useEffect(() => {
		const getUsers = async () => {
			const params = {
				...query,
				pageNum: page.pageNum,
				pageSize: page.pageSize,
			}

			const res = await getUserList(params)
			setTableData(res.data.list)
			setPage({ total: res.data.total })
		}
		getUsers()
	}, [page.pageNum, page.pageSize, query, setPage])


	return (
		<div>
			<header className="flex items-center mb-[12px]">
				<Button type="primary" icon={<PlusCircleOutlined />} >添加用户</Button>
				<div className="ml-[16px]">
					<Form layout="inline" form={form} onFinish={handleSearch}>
						<Form.Item<FieldType> name="username">
							<Input placeholder="请输入用户名" />
						</Form.Item>
						<Form.Item<FieldType> name="conditions">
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
				<Table rowKey={'id'} columns={tableColumns} dataSource={tableData} pagination={{
					total: page.total,
					current: page.pageNum,
					pageSize: page.pageSize,
					showQuickJumper: true,
					showTotal: (t) => `共 ${t} 条数据`,
					onChange: (pageNum, pageSize) => setPage({ pageNum, pageSize })
				}} />
			</main>
			{ dialogVisible && <FormDialg visible={dialogVisible} title="添加用户" onClose={() => setDialogVisible(false)} /> }
		</div>
	)
};

export default User;
