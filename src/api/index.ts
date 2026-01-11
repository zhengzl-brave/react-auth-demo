import request from '@/utils/request'
import qs from 'qs'
import type { BaseRoleInfo, MenuParam, PowerParam, UserBaseInfo } from './types'
// 查询用户
export const getUserList = async (params: {
	username?: string,
	conditions?: number,
	pageNum: number,
	pageSize: number
}) => {
	const res = await request.get(`/api/getUserList?${qs.stringify(params)}`)
	return res
}

// 添加用户
export const addUser = async (params: UserBaseInfo) => {
	const res = await request.post('/api/addUser', params)
	return res
}

// 编辑用户
export const editUser = async (params: UserBaseInfo) => {
	const res = await request.post('/api/upUser', params)
	return res
}

// 删除用户
export const deleteUser = async (params: { id: number }) => {
	const res = await request.post('/api/delUser', params)
	return res
}

// 获取所有角色
export const getAllRoles = async () => {
	const res = await request.get('/api/getAllRoles')
	return res
}

// 分配角色
export const setUserRoles = async (params: { id: number, roles: number[] }) => {
	const res = await request.post('/api/upUser', params)
	return res
}

// 分页获取角色
export const getRolesByPage = async (params: {
	pageNum: number;
	pageSize: number;
	title?: string;
	conditions?: number;
}) => {
	const res = await request.get(`/api/getroles?${qs.stringify(params)}`)
	return res
}

// 新增角色
export const addRole = async (params: BaseRoleInfo) => {
	const res = await request.post('/api/addrole', params)
	return res
}

// 编辑角色
export const editRole = async (params: BaseRoleInfo) => {
	const res = await request.post('/api/uprole', params)
	return res
}

// 删除角色
export const delRole = async (params: { id: number }) => {
	const res = await request.post('/api/delrole', params)
	return res
}

// 获取菜单 + 权限列表
export const getAllMenusAndPowers = async () => {
	const res = await request.get('/api/getAllMenusAndPowers')
	return res
}

// 角色管理分配权限
export const setPowersByRoleId = async (params: { id: number, menus: number[], powers: number[] }) => {
	const res = await request.post('/api/setPowersByRoleId', params)
	return res
}

// 根据菜单ID查询其下的权限数据
export const getPowerDataByMenuId = async (params: { menuId: number | null }) => {
	const res = await request.get(`/api/getpowerbymenuid?${qs.stringify(params)}`)
	return res
}

// 添加角色
export const addPowers = async (params: PowerParam) => {
	const res = await request.post('/api/addpower', params)
	return res
}

// 编辑权限
export const editPowers = async (params: PowerParam) => {
	const res = await request.post('/api/uppower', params)
	return res
}

// 删除权限
export const delPower = async (params: { id: number }) => {
	const res = await request.post('/api/delpower', params)
	return res
}

// (批量)通过角色ID给指定角色设置菜单及权限
export const setPowersByRoleIds = async (params: {
	id: number;
	menus: number[];
	powers: number[];
}[]) => {
	const res = await request.post('/api/setPowersByRoleIds', params)
	return res
}

// 添加菜单
export const addMenu = async (params: MenuParam) => {
	const res = await request.post('/api/addmenu', params)
	return res
}

// 编辑菜单
export const editMenu = async (params: MenuParam) => {
	const res = await request.post('/api/upmenu', params)
	return res
}

// 登录
export const login = async (params: { username: string, password: string }) => {
	const res = await request.post('/api/login', params)
	return res
}

// 根据角色ID获取角色信息
export const getRoleById = async(params: { id: number | number[]}) => {
	const res = await request.post(`/api/getRoleById`, params)
	return res
}

// 根据菜单ID获取对应的菜单信息
export const getMenusById = async(params: { id: number | number[]}) => {
	const res = await request.post(`/api/getMenusById`, params)
	return res
}

// 根据权限ID查询对应的权限数据
export const getPowerById = async(params: { id: number | number[]}) => {
	const res = await request.post(`/api/getPowerById`, params)
	return res
}
