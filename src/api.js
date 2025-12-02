import axios from "axios";

import BACK_END_URL from "./APIEndpoint";
const API_URL = BACK_END_URL;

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

export const addFunds = async (token, amount = 105) => {
  const response = await axios.post(
    `${API_URL}/wallet/add`,
    { amount, description: "Wallet Deposit" },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

export const withdrawFunds = async (
  token,
  amount = 105,
  transaction_pin = "1234",
  bank_details = "My Bank"
) => {
  const response = await axios.post(
    `${API_URL}/wallet/withdraw`,
    { amount, transaction_pin, bank_details },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

export const getMarketData = async () => {
  try {
    const response = await axios.get(`${API_URL}/market`);
    return response.data; 
  } catch (error) {
    console.error("Error fetching market data:", error.message);
    throw error;
  }
};

export const buyProperty = async ({ token, property_id, transaction_pin, quantity, target_price }) => {
  try {
    const response = await axios.post(
      `${API_URL}/investor/orders/buy`,
      { 
        property_id, 
        transaction_pin, 
        quantity, 
        target_price,
        type: "MARKET_BUY"  
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error buying property:",
      error.response?.data?.detail || error.response?.data || error.message
    );
    throw error;
  }
};

export const sellProperty = async ({
  token,
  property_id,
  transaction_pin,
  quantity,
  target_price = 0,
}) => {
  try {
    const response = await axios.post(
      `${API_URL}/investor/orders/sell`,
      {
        property_id,
        transaction_pin, 
        quantity,
        target_price,
        type: "MARKET_BUY", 
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error selling property:",
      error.response?.data?.detail || error.response?.data || error.message
    );
    throw error;
  }
};
