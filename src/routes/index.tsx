import type React from "react";
import { HashRouter } from 'react-router-dom'
import Router from "./Router";
import { App, ConfigProvider } from 'antd';
import { useTranslation } from "react-i18next";
import zhCN from 'antd/es/locale/zh_CN';
import enUS from 'antd/es/locale/en_US';
import { useEffect } from "react";
import { uncompile } from "@/utils";
import { useSystemStore } from "@/stores";

const RoutePage: React.FC = () => {
	const { i18n } = useTranslation()
	const currentLanguage = i18n.language
	const { userinfo, setUserContent } = useSystemStore()

	// 当刷新时候，需要重新给 store 赋值
	useEffect(() => {
		const users = sessionStorage.getItem('uerInfo')
		if(users && (JSON.stringify(userinfo) === '{}' || !userinfo)) {
			const infos = JSON.parse(uncompile(sessionStorage.getItem('uerInfo') as string))
			console.log('infos', infos)
			setUserContent({
				userinfo: infos.baseUser,
				menus: infos.menus,
				powers: infos.powers,
				roles: infos.roles
			})
		}
	}, [userinfo, setUserContent])
	return (
		<HashRouter>
			<ConfigProvider locale={currentLanguage === 'en' ? enUS : zhCN}>
				<App className="h-full">
					<Router />
				</App>
			</ConfigProvider>
		</HashRouter>
	)
}

export default RoutePage
