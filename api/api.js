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

export const addFunds = async (token, amount = 105) => {
  const response = await axios.post(
    `${API_URL}/wallet/add`,
    { amount, description: "Wallet Deposit" },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// Withdraw funds from wallet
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
    return response.data; // should return array of approved properties
  } catch (error) {
    console.error("Error fetching market data:", error.message);
    throw error;
  }
};

// Place this in your api.js file

export const buyProperty = async ({ token, property_id, transaction_pin, quantity, target_price }) => {
  try {
    const response = await axios.post(
      `${API_URL}/investor/orders/buy`,
      { 
        property_id, 
        transaction_pin, 
        quantity, 
        target_price,
        type: "MARKET_BUY"  // <-- required field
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
  quantity,
  target_price = 0,
}) => {
  try {
    const response = await axios.post(
      `${API_URL}/investor/orders/sell`,
      {
        property_id,
        transaction_pin: "user2", // hardcoded like buy API
        quantity,
        target_price,
        type: "MARKET_BUY", // keep same as API requirement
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
