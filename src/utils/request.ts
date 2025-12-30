import axios from "axios";
import Mock from "mockjs";
import mock from '../../mock/app-data.js'
import { baseUrl } from "@/config/index.js";

Mock.mock(/\/api.*/, (options: any) => {
  const res = mock(options);
  return res
})

axios.defaults.baseURL = baseUrl
axios.defaults.withCredentials = false

axios.interceptors.response.use((response) => {
  return response?.data
})

export default axios
