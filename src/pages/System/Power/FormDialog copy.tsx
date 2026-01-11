import { addPowers, editPowers, getAllRoles, setPowersByRoleIds } from "@/api"
import type { BaseRoleInfo } from "@/api/types"
import { Modal, Form, Input, Select, Checkbox, message, type GetProp } from "antd"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import type { TableType } from "."

interface Props {
	open: boolean
	menuId: number
	mode: 'add' | 'edit' | 'view'
	data: TableType | null
	onClose: () => void
	onSuccess: (cb?: any) => void
}
const FormDialog: React.FC<Props> = ({ open, onClose, menuId, onSuccess, mode, data }) => {
	const [form] = Form.useForm()
	const [roles, setRoles] = useState<BaseRoleInfo[]>([])
	const [checks, setChecks] = useState<number[]>([])
	const [messageApi, handler] = message.useMessage()
	const isView = mode === 'view'
	const rolesOptions = useMemo(() => roles.map(item => ({ label: item.title, value: item.id })), [roles])
	const fetchRoles = useCallback(async () => {
		const res = await getAllRoles()
		setRoles(res.data)
	}, [])

	console.log('====child-render====')

	const initChecks = useCallback(() => {
		if (data?.id) {
			setChecks(roles.filter(r => {
				const menuPower = r.menuAndPowers?.find(item => item.menuId === data?.menu)
				if (menuPower) {
					return menuPower.powers.includes(data?.id)
				} else {
					return false
				}
			}).map(item => item.id!))
		} else {
			setChecks([])
		}
	}, [data, roles])

	useEffect(() => {
		if (open) {
			if (data) {
				form.setFieldsValue(data)
				initChecks()
			} else {
				form.resetFields()
			}
		}
	}, [open, data, form, initChecks])

	const handleCheckChange: GetProp<typeof Checkbox.Group, 'onChange'> = (checkedValues) => {
		setChecks(checkedValues as unknown as number[])
	}
	const setPowerByRoles = async (id: number, roleIds: number[]) => {
		const params = roles.map((item: BaseRoleInfo) => {
			const powersTmep = new Set(
				item.menuAndPowers!.reduce((a, b) => [...a, ...b.powers], [] as number[])
			)
			if (roleIds.includes(item.id!)) {
				powersTmep.add(id)
			} else {
				powersTmep.delete(id)
			}
			return {
				id: item.id!,
				menus: item.menuAndPowers!.map(item => item.menuId),
				powers: Array.from(powersTmep)
			}
		})
		const res = await setPowersByRoleIds(params)
		return res
	}
	const handleSubmit = async () => {
		const values = await form.validateFields()
		const p = {
			...values,
			menu: menuId || 0,
		}
		const api = mode === 'edit' ? editPowers : addPowers
		const params = mode === 'edit' ? { ...p, id: data!.id } : p
		const res = await api(params)
		if (res.status === 200) {
			messageApi.success(mode === 'edit' ? '编辑成功' : '新增成功')
			onSuccess()
			const info = await setPowerByRoles(res.data.id, checks)
			if (info.status === 200) {
				fetchRoles()
			}
		}
	}
	useEffect(() => {
		fetchRoles()
	}, [fetchRoles])
	return (<>
		{handler}
		<Modal open={open} onCancel={onClose} onOk={handleSubmit} destroyOnHidden title={
			{ 'add': '新增权限', 'edit': '编辑权限', 'view': '查看权限' }[mode]
		}  footer={isView ? null : undefined}>
			<Form form={form} labelCol={{ span: 4 }} wrapperCol={{ span: 20 }} name="powerDialogForm" disabled={isView}>
				<Form.Item label="权限名称" name="title">
					<Input />
				</Form.Item>
				<Form.Item label="Code" name="code">
					<Input />
				</Form.Item>
				<Form.Item label="描述" name="desc">
					<Input.TextArea rows={2}></Input.TextArea>
				</Form.Item>
				<Form.Item label="排序" name="sorts">
					<Input type="number" />
				</Form.Item>
				<Form.Item label="状态" name="conditions">
					<Select allowClear options={[
						{ value: 1, label: '启用' }, { value: -1, label: '禁用' }
					]}></Select>
				</Form.Item>
				<Form.Item label="赋予">
					<Checkbox.Group options={rolesOptions} value={checks} onChange={handleCheckChange}></Checkbox.Group>
				</Form.Item>
			</Form>
		</Modal>
	</>)
}

export default FormDialog
