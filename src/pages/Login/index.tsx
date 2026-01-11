import { login } from "@/api"
import { useSystemStore } from "@/stores"
import { compile, uncompile } from "@/utils"
import { Button, Checkbox, Form, Input, message, type CheckboxProps  } from "antd"
import type React from "react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

const Login: React.FC = () => {
	const [form] = Form.useForm()
	const [messageApi, handler] = message.useMessage()
	const { setUserInfo, fetchUsersContent } = useSystemStore()
	const [remember, setRemember] = useState(false)
	const navigate = useNavigate()
	// 提交登录
	const submitLogin = async () => {
		const values = await form.validateFields()
		const params = {
			username: values.username,
			password: values.password
		}
		const res = await login(params)
		if (res.status === 200) {
			// 存储用户信息
			setUserInfo(res.data)
			// 基于上面用户信息拿到角色，菜单，权限
			await fetchUsersContent(false)
			messageApi.success('登录成功')

			navigate('/')
			// 记住密码
			if(remember) {
				localStorage.setItem('userInfo', JSON.stringify({
					username: values.username,
					password: compile(values.password)
				}))
			} else {
				localStorage.removeItem('userInfo')
			}
		} else {
			messageApi.error('登录失败')
		}
	}

	// 如果 localStorage 中有用户信息,说明记住密码，则填充账号密码
	useEffect(() => {
		const userInfo = localStorage.getItem('userInfo')
		if (userInfo) {
			const info = JSON.parse(userInfo)
			setRemember(true)
			form.setFieldsValue({ username: info.username, password: uncompile(info.password) })
		}
	}, [form])

	// 勾选记住密码
	const onSelectRemember: CheckboxProps['onChange'] = (e) => {
		setRemember(e.target.checked)
	}
	return (
		<div className="login-wrap w-full h-full relative">
			{handler}
			<div className="w-100 h-80 bg-[#fff] p-5 absolute right-28 top-[40%] -translate-y-1/2 rounded-md">
				<div className="text-center text-xl font-bold mb-4" >登录</div>
				<Form form={form}>
					<Form.Item name="username">
						<Input placeholder="请输入用户名" />
					</Form.Item>
					<Form.Item name="password">
						<Input.Password placeholder="请输入密码" />
					</Form.Item>
					<div className="flex items-center mt-12">
						<Checkbox checked={remember}  onChange={onSelectRemember}>记住密码</Checkbox>
						<div className="flex-1 ml-4"><Button block type="primary" onClick={submitLogin}>登录</Button></div>
					</div>
				</Form>
			</div>
		</div>
	)
}

export default Login
