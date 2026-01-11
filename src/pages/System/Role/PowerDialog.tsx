import { getAllMenusAndPowers, setPowersByRoleId } from "@/api"
import { buildMenuTree, type MenuTreeItem } from "@/utils"
import { Modal, Table, Checkbox, message, type TableProps } from "antd"
import React, { useEffect, useState, useRef } from "react"
import type { TableType as RoleItem } from "."

interface Props {
	open: boolean
	onClose: () => void
	data: RoleItem | null
	onSuccess: () => void
}
interface PowerType {
	id: number
	menu: number
	title: string
	code: string
	desc: string
	sorts: number
	conditions: number
}

type TableRowSelection<T extends object = object> = TableProps<T>['rowSelection'];
const PowerDialog: React.FC<Props> = ({ open, onClose, data, onSuccess }) => {
	// 菜单权限树表格数据
	const [tableData, setTableData] = useState<MenuTreeItem[]>([])
	// 选中表格ID，每行记录代表一个菜单
	const [menuSelected, setMenuSelected] = useState<React.Key[]>([])
	// 菜单和权限的映射，以菜单ID为key，权限ID为value,用set处理权限ID是可以去重及更方便操作
	const [selectedPowerMap, setSelectedPowerMap] = useState<Map<number, Set<number>>>(new Map())
	// 保存上一次表格的 selection 记录的菜单ID
	const prevSelectedMenuIdsRef = useRef<React.Key[]>([])
	const [messageApi, handler] = message.useMessage()

	const columns = [
		{ title: '菜单', dataIndex: 'title', key: 'title' },
		{
			title: '权限', dataIndex: 'powers', key: 'powers', render: (values: PowerType[], record: MenuTreeItem) => {
				const curPowers = selectedPowerMap.get(record.id) ?? new Set<number>()
				return values.map((item) => (<Checkbox key={item.id} checked={curPowers?.has(item.id)} onChange={(e) => {
					// new Map 重新克隆一份，防止直接修改state
					const nextPowerMap = new Map(selectedPowerMap)
					const set = new Set(nextPowerMap.get(record.id) ?? [])
					// 根据勾选更新权限set
					if (e.target.checked) {
						set.add(item.id)
					} else {
						set.delete(item.id)
					}
					nextPowerMap.set(record.id, set)
					setSelectedPowerMap(nextPowerMap)
					setMenuSelected(prev => {
						const next = new Set(prev)
						// 菜单ID是否选中需要看是否至少有一个权限被勾选，如果当前菜单项没有勾选权限，则菜单selection不应该勾选
						if (set.size > 0) {
							next.add(record.id)
						} else {
							next.delete(record.id)
						}
						prevSelectedMenuIdsRef.current = Array.from(next)
						return Array.from(next)
					})

				}}>{item.title}</Checkbox>))
			}
		},
	]

	// 表格多选配置
	const rowSelection: TableRowSelection<MenuTreeItem> = {
		checkStrictly: true,
		selectedRowKeys: menuSelected,
		onChange: (nextKeys) => {
			const prevKeys = prevSelectedMenuIdsRef.current
			const removedKeys = prevKeys.filter(key => !nextKeys.includes(key))
			if (removedKeys.length > 0) {
				setSelectedPowerMap(preMap => {
					const nextMap = new Map(preMap)
					removedKeys.forEach(menuId => {
						// 移除的菜单对应权限new Set() 表示置空
						nextMap.set(Number(menuId), new Set())
					})
					return nextMap
				})
			}
			setMenuSelected(nextKeys)
			prevSelectedMenuIdsRef.current = nextKeys
		},
	};

	// 打开弹窗时同步权限item的数据
	useEffect(() => {
		if (!data || !open) return
		const menuIds: number[] = []
		const powerMap = new Map<number, Set<number>>()
		data.menuAndPowers?.forEach(item => {
			menuIds.push(item.menuId)
			powerMap.set(item.menuId, new Set(item.powers))
		})
		setMenuSelected(menuIds)
		setSelectedPowerMap(powerMap)
		prevSelectedMenuIdsRef.current = menuIds

	}, [data, open])

	// 初始化菜单权限列表数据
	const fetchPowers = async () => {
		const res = await getAllMenusAndPowers()
		const tree = buildMenuTree(res.data)
		setTableData(tree)
	}
	useEffect(() => {
		fetchPowers()
	}, [])

	// 分配权限
	const handleSubmit = async () => {
		const powers: number[] = []
		for(const val of selectedPowerMap.values()) {
			powers.push(...Array.from(val))
		}
		const params = {
			id: data!.id,
			menus: menuSelected as number[],
			powers
		}
		const res = await setPowersByRoleId(params)
		if (res.status === 200) {
			messageApi.success('分配权限成功')
			onSuccess()
		}
	}
	return (
		<>
		{ handler }
			<Modal open={open} onCancel={onClose} width={700} onOk={handleSubmit} destroyOnHidden>
				<Table<MenuTreeItem> rowSelection={rowSelection} expandable={{ defaultExpandAllRows: true }}
					rowKey={(record) => record.id} columns={columns} dataSource={tableData} pagination={false} />
			</Modal>
		</>
	)
}

export default React.memo(PowerDialog)
