import { Modal, Form, Input, Select } from "antd";
import type React from "react";

interface IProps {
	visible: boolean
	title: string
	onClose: () => void
}

const FormDialg: React.FC<IProps> = ({ visible, title, onClose }) => {
	console.log('dialog-Render')
	const [form] = Form.useForm()
	return (
		<>
		<Modal open={visible} title={title} destroyOnHidden onCancel={onClose}>
			<Form form={form}  name="dialog">
				<Form.Item label="用户名" name="username">
					<Input placeholder="请输入用户名" />
				</Form.Item>
				<Form.Item label="密码" name="password">
					<Input.Password placeholder="请输入密码" autoComplete="off" />
				</Form.Item>
				<Form.Item label="电话" name="phone">
					<Input placeholder="请输入电话" />
				</Form.Item>
				<Form.Item label="邮箱" name="email">
					<Input placeholder="请输入邮箱" />
				</Form.Item>
				<Form.Item label="描述" name="desc">
					<Input.TextArea placeholder="请输入描述" rows={2} />
				</Form.Item>
				<Form.Item label="状态" name="conditions">
					<Select allowClear placeholder="请选择状态" options={[
						{ label: '启用', value: 1 },
						{ label: '禁用', value: -1 },
					]}></Select>
				</Form.Item>
			</Form>
		</Modal>
		</>
	)
};

export default FormDialg;
