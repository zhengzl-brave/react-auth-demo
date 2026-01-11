import { addPowers, editPowers, setPowersByRoleIds } from "@/api"
import type { BaseRoleInfo } from "@/api/types"
import { Modal, Form, Input, Select, Checkbox, message, type GetProp } from "antd"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import type { TableType } from "."
import { useSystemStore } from "@/stores"

interface Props {
  open: boolean
  menuId: number
  mode: 'add' | 'edit' | 'view'
  data: TableType | null
  onClose: () => void
  onSuccess: (cb?: () => void) => void
}

const FormDialog: React.FC<Props> = ({ open, onClose, menuId, onSuccess, mode, data }) => {
  const [form] = Form.useForm()
  const [checks, setChecks] = useState<number[]>([])
  const [messageApi, handler] = message.useMessage()
	const { roles, fetchUsersContent } = useSystemStore()

  const isView = mode === 'view'

  // 角色选项只在 roles 变化时计算
  const rolesOptions = useMemo(() => {
    return roles.map(item => ({ label: item.title, value: item.id }))
  }, [roles])

  // 初始化勾选
  const initChecks = useCallback(() => {
    if (!data?.id) {
      setChecks([])
      return
    }

    const checkedRoleIds = roles
      .filter(role => {
        const menuPower = role.menuAndPowers?.find(item => item.menuId === data.menu)
        return menuPower?.powers.includes(data.id)
      })
      .map(item => item.id!)

    setChecks(checkedRoleIds)
  }, [data, roles])

  // 弹窗打开时初始化表单
  useEffect(() => {
    if (!open) return

    if (data) {
      form.setFieldsValue(data)
      initChecks()
    } else {
      form.resetFields()
      setChecks([])
    }
  }, [open, data, form, initChecks])

	// 赋予权限勾选
  const handleCheckChange: GetProp<typeof Checkbox.Group, 'onChange'> = useCallback((checkedValues) => {
    setChecks(checkedValues as number[])
  }, [])

	// 根据角色ID设置权限
  const setPowerByRoles = useCallback(async (id: number, roleIds: number[]) => {
    const params = roles.map((item: BaseRoleInfo) => {
      const powersSet = new Set(
        item.menuAndPowers!.reduce((a, b) => [...a, ...b.powers], [] as number[])
      )

      if (roleIds.includes(item.id!)) {
        powersSet.add(id)
      } else {
        powersSet.delete(id)
      }

      return {
        id: item.id!,
        menus: item.menuAndPowers!.map(item => item.menuId),
        powers: Array.from(powersSet)
      }
    })

    return setPowersByRoleIds(params)
  }, [roles])

	// 表单提交
  const handleSubmit = useCallback(async () => {
    const values = await form.validateFields()

    const payload = {
      ...values,
      menu: menuId || 0
    }

    const api = mode === 'edit' ? editPowers : addPowers
    const params = mode === 'edit' ? { ...payload, id: data!.id } : payload

    const res = await api(params)

    if (res.status === 200) {
      messageApi.success(mode === 'edit' ? '编辑成功' : '新增成功')
      onSuccess()

			// 提交表单后，需要根据当前这条权限，为角色赋予权限
      const info = await setPowerByRoles(res.data.id, checks)
      if (info.status === 200) {
        fetchUsersContent(true)
      }
    }
  }, [form, menuId, mode, data, checks, onSuccess, setPowerByRoles, messageApi, fetchUsersContent])

  return (
    <>
      {handler}
      <Modal
        open={open}
        onCancel={onClose}
        onOk={handleSubmit}
        destroyOnHidden
        title={{ add: '新增权限', edit: '编辑权限', view: '查看权限' }[mode]}
        footer={isView ? null : undefined}
      >
        <Form
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 20 }}
          disabled={isView}
        >
          <Form.Item label="权限名称" name="title">
            <Input />
          </Form.Item>
          <Form.Item label="Code" name="code">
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
              { value: 1, label: '启用' },
              { value: -1, label: '禁用' }
            ]} />
          </Form.Item>
          <Form.Item label="赋予">
            <Checkbox.Group
              options={rolesOptions}
              value={checks}
              onChange={handleCheckChange}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default React.memo(FormDialog)
