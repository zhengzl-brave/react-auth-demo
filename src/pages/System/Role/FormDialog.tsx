import { addRole, editRole } from "@/api"
import { Form, Input, Modal, Select, message } from "antd"
import { type TableType } from '.'
import React, { useEffect } from "react"

interface Props {
	open: boolean
	mode: 'add' | 'edit' | 'view'
	data?: TableType | null
	onClose: () => void
	onSuccess: () => void
}

const FormDialog: React.FC<Props> = ({ open, mode, data, onClose, onSuccess }) => {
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

	const handleSubmit = async () => {
		try {
			const values = await form.validateFields()
			const api = mode === 'edit' ? editRole : addRole
			const params = mode === 'edit' ? { ...values, id: data!.id } : values
			const res = await api(params)
			if (res.status === 200) {
				messageApi.success(mode === 'edit' ? '编辑成功' : '新增成功')
				onSuccess()
			}
		} catch (error) {
			console.log(error)
		}

	}
	return (
		<>
			{holder}
			<Modal open={open} onCancel={onClose} destroyOnHidden title={
				{ add: '新增角色', edit: '编辑角色', view: '查看角色' }[mode]
			} onOk={handleSubmit} footer={isView ? null : undefined}>
				<Form form={form} labelCol={{ span: 4 }} wrapperCol={{ span: 20 }} disabled={isView} name="roleDialogForm">
					<Form.Item label="角色名称" name="title">
						<Input />
					</Form.Item>
					<Form.Item label="描述" name="desc">
						<Input.TextArea rows={2} />
					</Form.Item>
					<Form.Item label="排序" name="sorts">
						<Input type="number" />
					</Form.Item>
					<Form.Item label="状态" name="conditions">
						<Select allowClear options={[
							{ label: '启用', value: 1 },
							{ label: '禁用', value: -1 },
						]}></Select>
					</Form.Item>
				</Form>
			</Modal>
		</>
	)
}

export default React.memo(FormDialog)
