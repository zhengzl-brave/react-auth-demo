import { Modal, Form, Input, Select, message } from "antd";
import React, { useEffect } from "react";
import { IconsData } from './icon'
import Icon from "@/components/Icon";
import { addMenu, editMenu } from "@/api";
import type { MenuItem } from "@/utils";

interface Props {
	open: boolean
	menuId: number | null
	mode: 'add' | 'edit' | 'view'
	data: MenuItem | null
	onClose: () => void
	onSuccess: () => void
}
const FormDialog: React.FC<Props> = ({ open, onClose, menuId, mode, onSuccess, data }) => {
	const [form] = Form.useForm()
	const [messageApi, handler] = message.useMessage()
	// 提交表单：新增、编辑
	const handleSubmit = async () => {
		const values = await form.validateFields()
		const api = mode === 'edit' ? editMenu : addMenu
		const params = {
			...values,
			parent: menuId
		}
		if (mode === 'edit') params.id = data!.id
		const res = await api(params)
		if (res.status === 200) {
			onSuccess()
			messageApi.success(mode === 'edit' ? '编辑成功' : '新增成功')
		}
	}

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
	return (
		<>
			{handler}
			<Modal open={open} onCancel={onClose} title={{ add: '新增菜单', edit: '编辑菜单', view: '查看菜单' }[mode]}
				onOk={handleSubmit}
			>
				<Form form={form}>
					<Form.Item label="菜单名称" name="title">
						<Input placeholder="请输入菜单名称" />
					</Form.Item>
					<Form.Item label="菜单链接" name="url">
						<Input placeholder="请输入菜单链接" />
					</Form.Item>
					<Form.Item label="图标" name="icon">
						<Select options={IconsData.map(item => ({
							label: <Icon type={item} />, value: item
						}))}></Select>
					</Form.Item>
					<Form.Item label="描述" name="desc">
						<Input.TextArea rows={2} />
					</Form.Item>
					<Form.Item label="排序" name="sorts">
						<Input type="number" />
					</Form.Item>
					<Form.Item label="状态" name="conditions">
						<Select options={[{ label: '启用', value: 1 }, { label: '禁用', value: -1 }]}></Select>
					</Form.Item>
					{mode === 'add' && (
						<Form.Item label="赋予">
							<span className="text-[#00a854]">新增菜单后请前往角色管理将菜单授权给相关角色</span>
						</Form.Item>
					)}
				</Form>
			</Modal>
		</>
	)
}

export default React.memo(FormDialog)
