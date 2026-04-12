import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

export const searchFields = async (content: string) => {
  const response = await axios.get(`${API_BASE_URL}/api/query/${content}`);
  return response.data;
};
