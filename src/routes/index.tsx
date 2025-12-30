import type React from "react";
import { HashRouter } from 'react-router-dom'
import Router from "./Router";
import { App, ConfigProvider } from 'antd';
import { useTranslation } from "react-i18next";
import zhCN from 'antd/es/locale/zh_CN';
import enUS from 'antd/es/locale/en_US';

const RoutePage: React.FC = () => {
	const { i18n } = useTranslation()
	const currentLanguage = i18n.language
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
