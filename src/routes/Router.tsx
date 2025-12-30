import { useRoutes, type RouteObject } from "react-router-dom";
import { lazy, Suspense } from 'react'
import { Spin } from 'antd';
import Home from "@/pages/Home";
import BaseLayout from "@/layout/BaseLayout";

// Loading 组件
const PageLoading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <Spin size="large" />
  </div>
);

// 懒加载组件
const Menu = lazy(() => import('@/pages/System/Menu'));
const User = lazy(() => import('@/pages/System/User'));
const Power = lazy(() => import('@/pages/System/Power'));
const Role = lazy(() => import('@/pages/System/Role'));

// 带 Suspense 的包装器
const withSuspense = (Component: React.LazyExoticComponent<React.FC<any>>) => (
  <Suspense fallback={<PageLoading />}>
    <Component />
  </Suspense>
);

const routes:RouteObject[] = [
	{ path: '/', element: <BaseLayout />, children: [
		{ path: 'home', element: <Home /> },
	]},
	{ path: '/system', element: <BaseLayout /> , children: [
		{ path: 'menu', element: withSuspense(Menu) },
		{ path: 'user', element: withSuspense(User) },
		{ path: 'power', element: withSuspense(Power) },
		{ path: 'role', element: withSuspense(Role) },
	]}
]

function Router() {
	return <>
		{ useRoutes(routes) }
	</>
}

export default Router
