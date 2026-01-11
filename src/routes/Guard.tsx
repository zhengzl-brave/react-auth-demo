import { useSystemStore } from "@/stores";
import type { TMenu } from "@/stores/types";
import { uncompile } from "@/utils";
import type React from "react";
import { useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";

interface IProps {
	children: React.ReactNode
}

// 未登录用户重定向到登录页
export function AuthNoLogin(props: IProps) {
	const userInfo = sessionStorage.getItem('uerInfo')
	if(!userInfo) {
		return <Navigate to="/login" replace />
	}
	return props.children
}

// 已登录的用户，不应该进入login页，直接重定向到主页
export function AuthWithLogin(props: IProps) {
	const userInfo = sessionStorage.getItem('uerInfo')
	if(userInfo) {
		return <Navigate to="/" replace />
	}
	return props.children
}

// 已登录，但没有权限访问当前页面，跳401
export function AuthNoPower(props: IProps) {
	const location = useLocation()
	const { menus } = useSystemStore()
	const isPower = useMemo(() => {
		let menuList: TMenu[] = []
		if(menus?.length) {
			menuList = menus
		} else if(sessionStorage.getItem('uerInfo')) {
			menuList = JSON.parse(uncompile(sessionStorage.getItem('uerInfo') as string)).menus || []
		}
		const m: string[] = menuList.map(menu => menu.url)
		if(m.includes(location.pathname)) {
			return true
		}
		return false
	}, [menus, location.pathname])

	if(!isPower && location.pathname !== '/401') {
		return <Navigate to="/401" replace />
	}
	return props.children
}
