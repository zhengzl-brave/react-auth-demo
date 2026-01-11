import React, { useEffect, useState } from 'react'
import { Modal, Tree, message, type TreeProps } from 'antd'
import type { DataNode } from 'antd/es/tree'
import { setUserRoles } from '@/api'
import type { TableType } from '.'
import { useSystemStore } from '@/stores'

interface Props {
	open: boolean
	onClose: () => void
	data?: TableType | null
	onSuccess: () => void
}

interface RoleType {
	id: number
	title: string
	conditions: number
	sorts: number
}

const RoleDialog: React.FC<Props> = ({
	open,
	onClose,
	data,
	onSuccess,
}) => {
	const [treeData, setTreeData] = useState<DataNode[]>([])
	const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([])
	const [messageApi, holder] = message.useMessage()
	const { roles } = useSystemStore()

	/** 拉取角色树（只需一次） */
	useEffect(() => {
		if (!open) return

		const fetchRoles = async () => {
			const nodes: DataNode[] = roles.map((item: RoleType) => ({
				key: item.id,
				title: item.title,
			}))
			setTreeData(nodes)
		}

		fetchRoles()
	}, [open, roles])

	/** 弹窗打开时回填用户角色, 注意，如果先执行这里 checkedKeys 有值了，但是 treeData 还没拉取值时候，会报警告，所以下面加了 treeData.length > 0 的判断 */
	useEffect(() => {
		if (open && data?.roles) {
			setCheckedKeys(data.roles)
		}
	}, [open, data])

	// 勾选角色
	const handleCheck: TreeProps['onCheck'] = (_, info) => {
		const roleIds = info.checkedNodes.map(
			(node) => Number(node.key)
		)
		setCheckedKeys(roleIds)
	}

	const handleSubmit = async () => {
		if (!data) return

		const res = await setUserRoles({
			id: data.id,
			roles: checkedKeys as number[],
		})

		if (res.status === 200) {
			messageApi.success('分配角色成功')
			onSuccess()
		}
	}

	return (
		<>
			{holder}
			<Modal open={open} title="分配角色" onCancel={onClose} onOk={handleSubmit} destroyOnHidden>
				{treeData.length > 0 && (
					<Tree
						checkable
						treeData={treeData}
						checkedKeys={checkedKeys}
						onCheck={handleCheck}
					/>
				)}
			</Modal>
		</>
	)
}

export default React.memo(RoleDialog)
