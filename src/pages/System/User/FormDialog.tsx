import React, { useEffect } from 'react'
import { Modal, Form, Input, Select, message } from 'antd'
import { addUser, editUser } from '@/api'
import type { TableType } from '.'

interface Props {
	open: boolean
	mode: 'add' | 'edit' | 'view'
	data?: TableType | null
	onClose: () => void
	onSuccess: () => void
}

const FormDialog: React.FC<Props> = ({
	open,
	mode,
	data,
	onClose,
	onSuccess,
}) => {
	const [form] = Form.useForm()
	const [messageApi, holder] = message.useMessage()

	const isView = mode === 'view'

	// 打开表单，如果有传当前记录，则回填，否则认为是新增，则清空表单
	useEffect(() => {
		if (open) {
			if (data) {
				form.setFieldsValue(data)
			} else {
				form.resetFields()
			}
		}
	}, [open, data, form])

	// 提交表单：新增、编辑
	const handleSubmit = async () => {
		try {
			const values = await form.validateFields()

			const api = mode === 'edit' ? editUser : addUser
			const params =
				mode === 'edit' ? { ...values, id: data!.id } : values

			const res = await api(params)
			if (res.status === 200) {
				messageApi.success(mode === 'edit' ? '编辑成功' : '新增成功')
				onSuccess()
			}
		} catch (error) {
			console.log(error)
			messageApi.warning('请填写完整信息')
		}
	}

	return (
		<>
			{holder}
			<Modal
				open={open}
				title={{ 'add': '新增用户', 'edit': '编辑用户', 'view': '查看用户' }[mode]}
				onCancel={onClose}
				onOk={handleSubmit}
				footer={isView ? null : undefined}
				destroyOnHidden
			>
				<Form
					form={form}
					labelCol={{ span: 4 }}
					wrapperCol={{ span: 20 }}
					disabled={isView}
					name='userDialogForm'
				>
					<Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
						<Input />
					</Form.Item>

					<Form.Item label="密码" name="password" rules={[{ required: mode === 'add', message: '请输入密码' }, {
						min: 6, message: '密码长度不能小于6位'
					}]}>
						<Input.Password autoComplete="off" />
					</Form.Item>

					<Form.Item label="电话" name="phone">
						<Input />
					</Form.Item>

					<Form.Item label="邮箱" name="email">
						<Input />
					</Form.Item>

					<Form.Item label="描述" name="desc">
						<Input.TextArea rows={2} />
					</Form.Item>

					<Form.Item label="状态" name="conditions">
						<Select
							allowClear
							options={[
								{ label: '启用', value: 1 },
								{ label: '禁用', value: -1 },
							]}
						/>
					</Form.Item>
				</Form>
			</Modal>
		</>
	)
}

export default React.memo(FormDialog)
