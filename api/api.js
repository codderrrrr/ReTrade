import axios from "axios";

// Replace with your backend URL
const API_URL = "http://192.168.8.116:8000";

export const getUserProfile = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user profile:", error.message);
    throw error;
  }
};

export const getPortfolio = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/investor/portfolio`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching portfolio:", error.message);
    throw error;
  }
};
