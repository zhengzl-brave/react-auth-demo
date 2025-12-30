import request from '@/utils/request'
import qs from 'qs'
export const getUserList = async (params: {
	username?: string,
	conditions?: number,
	pageNum: number,
	pageSize: number
}) => {
	const res = await request.get(`/api/getUserList?${qs.stringify(params)}`)
	return res
}
