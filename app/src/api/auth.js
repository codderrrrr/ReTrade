import axios from "axios";
import { BASE_URL } from "../constants/apiEndPoints"; // make sure path is correct

export const signup = async (data) => {
  try {
    const response = await axios.post(`${BASE_URL}/auth/signup`, data, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data;
  } catch (error) {
    console.log("Signup error:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};
