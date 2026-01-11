import { getAllMenusAndPowers } from "@/api";
import { buildMenuTree, type MenuTreeItem } from "@/utils";
import { Checkbox, Modal, Table, type TableProps } from "antd";
import React, { useEffect, useRef, useState } from "react";
import { type TableType as RoleType } from '.'

interface Props {
	open: boolean                  // 弹窗是否打开
	onClose: () => void            // 关闭回调
	data?: RoleType | null         // 父组件传入的回显角色数据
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

/**
 * PowerDialog 组件
 *
 * 功能：
 * 1. 显示菜单表格 + 权限列
 * 2. 支持权限勾选 → 自动勾选对应行
 * 3. 行取消勾选 → 自动清空权限
 * 4. 支持父组件回显 selection 和权限
 *
 * 核心数据结构说明：
 * - selectedMenuIds: string[] | number[]
 *   用于记录被勾选的菜单行 id
 *
 * - selectedPowerMap: Map<number, Set<number>>
 *   key = menuId
 *   value = Set<powerId>
 *   例如：
 *   selectedPowerMap = {
 *     3 => Set([1,2,3]), // menuId=3，权限 id 1,2,3 被选中
 *     4 => Set([6,7])    // menuId=4，权限 id 6,7 被选中
 *   }
 *
 * 为什么用 Map + Set：
 * 1. Map：用来映射每个菜单对应的权限集合，方便通过 menuId 快速查找
 * 2. Set：每个菜单下权限 id 需要去重 + 快速 add/delete/check
 *    - 比如勾选权限 2，set.add(2) 如果重复不会重复添加
 *    - set.has(2) 可以快速判断权限是否勾选
 */
const PowerDialog: React.FC<Props> = ({ open, onClose, data }) => {
	/** 菜单树数据源 */
	const [menuTree, setMenuTree] = useState<MenuTreeItem[]>([])

	/** 当前选中的菜单行 id 列表 */
	const [selectedMenuIds, setSelectedMenuIds] = useState<React.Key[]>([])

	/**
	 * 权限选中状态
	 * Map<menuId, Set<powerId>>
	 *
	 * Map 用于：
	 * - key = menuId，快速找到某行菜单的权限集合
	 * - value = Set<powerId>，快速判断某个权限是否被选中
	 *
	 * 例子：
	 * selectedPowerMap = new Map([
	 *   [3, new Set([1,2,3])], // menuId=3
	 *   [4, new Set([6,7])]    // menuId=4
	 * ])
	 *
	 * 优势：
	 * - 通过 selectedPowerMap.get(menuId) 可以 O(1) 拿到当前行权限集合
	 * - 权限集合内部用 Set，可以快速 add / delete / has
	 */
	const [selectedPowerMap, setSelectedPowerMap] = useState<Map<number, Set<number>>>(new Map())

	/** 保存上一次 selection，用于 diff 对比找出被取消的行 */
	const prevSelectedMenuIdsRef = useRef<React.Key[]>([])

	/**
	 * 统一更新 selectedMenuIds 的函数
	 * 目的：
	 * - 所有更新都走这里，保证 state + ref 同步
	 * - 避免竞态问题
	 */
	const updateSelectedMenuIds = (updater: (prev: React.Key[]) => React.Key[]) => {
		setSelectedMenuIds(prev => {
			const next = updater(prev)
			prevSelectedMenuIdsRef.current = next
			return next
		})
	}

	console.log('==render-role==')

	/** 表格列定义 */
	const columns = [
		{ title: '菜单', dataIndex: 'title', key: 'title' },
		{
			title: '权限',
			dataIndex: 'powers',
			key: 'powers',
			render: (values: PowerType[], record: MenuTreeItem) => {
				// 获取当前行已勾选的权限集合
				// 如果 Map 中没有当前 menuId，则用空 Set
				const checkedSet = selectedPowerMap.get(record.id) ?? new Set<number>()

				/**
				 * 每个权限渲染一个 Checkbox
				 * 处理勾选和取消勾选
				 */
				return values.map(power => (
					<Checkbox
						key={power.id}
						checked={checkedSet.has(power.id)} // Set.has 检查是否选中
						onChange={(e) => {
							/**
							 * 克隆 Map 防止直接修改 state
							 * 注意：state 更新必须是新的对象
							 */
							const nextPowerMap = new Map(selectedPowerMap)

							// 获取当前行的 Set 权限集合，如果没有则创建一个新的 Set
							const set = new Set(nextPowerMap.get(record.id) ?? [])

							if (e.target.checked) {
								// 勾选权限
								set.add(power.id) // Set.add 自动去重
							} else {
								// 取消勾选权限
								set.delete(power.id) // Set.delete 删除
							}

							// 更新 Map 中对应 menuId 的 Set
							nextPowerMap.set(record.id, set)
							setSelectedPowerMap(nextPowerMap)

							/**
							 * 权限 → 行 selection 联动
							 * 逻辑：
							 * - 当前行至少有一个权限被勾选 → 勾选行
							 * - 当前行没有权限勾选 → 取消行勾选
							 *
							 * 例子：
							 * set = new Set([1,2]) → row selection 勾上
							 * set = new Set([])    → row selection 取消
							 */
							updateSelectedMenuIds(prev => {
								const next = new Set(prev) // 使用 Set 方便 add/delete
								if (set.size > 0) {
									next.add(record.id)
								} else {
									next.delete(record.id)
								}
								return Array.from(next) // 最终转换成 Array 赋值给 state
							})
						}}
					>
						{power.title}
					</Checkbox>
				))
			}
		}
	]

	/**
	 * 行选择配置
	 * rowSelection 是完全受控模式
	 * checkStrictly=true: 父子行互不影响
	 */
	const rowSelection: TableRowSelection<MenuTreeItem> = {
		selectedRowKeys: selectedMenuIds,
		checkStrictly: true,
		onChange: (nextKeys) => {
			const prevKeys = prevSelectedMenuIdsRef.current

			// 找出被取消勾选的行
			const removedKeys = prevKeys.filter(key => !nextKeys.includes(key))

			/**
			 * 行取消勾选 → 权限全部清空
			 *
			 * 例子：
			 * prevKeys = [2,3]
			 * nextKeys = [2]
			 * removedKeys = [3]
			 *
			 * selectedPowerMap 原来：
			 * Map {
			 *   3 => Set([1,2,3]),
			 *   2 => Set([6,7])
			 * }
			 *
			 * 更新后：
			 * Map {
			 *   3 => Set([]), // 被清空
			 *   2 => Set([6,7])
			 * }
			 */
			if (removedKeys.length > 0) {
				setSelectedPowerMap(prevMap => {
					const nextMap = new Map(prevMap) // 克隆 Map
					removedKeys.forEach(menuId => {
						nextMap.set(Number(menuId), new Set()) // 用空 Set 表示权限被清空
					})
					return nextMap
				})
			}

			// 更新 selection 状态和 prev ref
			prevSelectedMenuIdsRef.current = nextKeys
			setSelectedMenuIds(nextKeys)
		}
	}

	/** 获取菜单 + 权限数据并构造树 */
	const getPowers = async () => {
		const res = await getAllMenusAndPowers()
		const tree = buildMenuTree(res.data)
		setMenuTree(tree)
	}

	/** 初始化菜单树 */
	useEffect(() => {
		getPowers()
	}, [])

	/**
	 * 回显父组件传来的角色数据
	 *
	 * data.menuAndPowers = [
	 *   { menuId: 1, powers: [] },
	 *   { menuId: 3, powers: [1,2,3] },
	 *   ...
	 * ]
	 *
	 * 逻辑：
	 * - 将菜单 id 列表赋值给 selectedMenuIds
	 * - 将权限列表转换成 Map<menuId, Set<powerId>>，赋值给 selectedPowerMap
	 */
	useEffect(() => {
		if (!data) return

		const menuIds: number[] = []
		const powerMap = new Map<number, Set<number>>() // Map 保存每个菜单的权限 Set

		data.menuAndPowers!.forEach(item => {
			menuIds.push(item.menuId)
			powerMap.set(item.menuId, new Set(item.powers)) // Set 保存该菜单下权限
		})

		setSelectedMenuIds(menuIds)
		setSelectedPowerMap(powerMap)
		prevSelectedMenuIdsRef.current = menuIds
	}, [data])

	return (
		<Modal
			open={open}
			onCancel={onClose}
			title="菜单权限"
			width={700}
			destroyOnHidden
		>
			<Table<MenuTreeItem>
				rowKey="id"
				columns={columns}
				dataSource={menuTree}
				rowSelection={rowSelection}
				expandable={{ defaultExpandAllRows: true }}
				pagination={false}
			/>
		</Modal>
	)
}

export default PowerDialog
