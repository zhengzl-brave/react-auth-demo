import { getAllRoles, setUserRoles } from '@/api';
import { Modal, Tree, message, type TreeProps } from 'antd';
import React, { useEffect, useState } from 'react';
import type { TableType } from '.';

interface Props {
	open: boolean
	onClose: () => void
	data?:TableType | null
	onSuccess: () => void
}
interface PowerType {
	menuId: number
	powers: number[]
}
interface RoleType {
	id: number
	desc: string
	conditions: number
	sorts: number
	title: string
	menuAndPowers: PowerType[]
}

const RoleDilag: React.FC<Props> = ({ open, onClose, data, onSuccess }) => {
 const [treeData, setTreeData] = useState([])
 const [curRoles, setCurRoles] = useState<number[]>([])
 const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([]);
 const [messageApi, holder] = message.useMessage()
	const fetchTreeData = async () => {
		const res = await getAllRoles()
		const lists = res.data.map((item: RoleType) => ({ ...item, key: item.id  }))
		setTreeData(lists)
	}

	useEffect(() => {
		fetchTreeData()
	}, [])

	useEffect(() => {
		if (data && open) {
			const roles = data.roles || []
			console.log('555roles',roles)
			setCheckedKeys(roles)
		}
	}, [data, open])

	 const handleSelect: TreeProps['onCheck'] = (checkedKeysValue, e) => {
    console.log('onSelect1', checkedKeysValue);
		console.log('onSelect2', e);
		const roles =  e.checkedNodes.map((item: any) => item.id)
			setCurRoles(roles)
			setCheckedKeys(roles)
  };
	const handleSubmit = async () => {
		const params = {
			id: data!.id,
			roles: curRoles
		}
		const res = await setUserRoles(params)
		if (res.status === 200) {
			messageApi.success('分配角色成功')
			onSuccess()
		}
	}
  return <>
		{ holder }
		<Modal open={open} onCancel={onClose} destroyOnHidden onOk={handleSubmit}>
			<Tree checkable treeData={treeData} onCheck={handleSelect} checkedKeys={checkedKeys}  />
		</Modal>
	</>
};

export default RoleDilag;
