import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

export const searchFields = async (content: string) => {
  const response = await axios.get(`${API_BASE_URL}/api/query/${content}`);
  return response.data;
};
//alert
export const getAlerts = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/alerts`);
  return response.data;
};
//name
export const getFieldName = async (fieldId: number) => {
  const response = await axios.get(`${API_BASE_URL}/api/field-name/${fieldId}`);
  return response.data;
};
//获取月份报警数据
export const getMonthlyAlerts = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/stats/alerts/by-base`);
  return response.data;
};
//获取报警类型占比
export const getAlertTypeDistribution = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/stats/alerts/by-type`);
  return response.data;
};
//报警趋势
export const getAlertTrends = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/stats/alerts/trend`);
  return response.data;
};
