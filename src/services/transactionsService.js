import { fetchAPI } from "../utils/fetchRequest";
const API_URL = import.meta.env.VITE_API_URL;

export async function transactionsService(page = 1, limit = 20) {
  const user = JSON.parse(sessionStorage.getItem("user"));

  if (!user || !user.token) {
    throw new Error("User not logged in or token missing");
  }
  const token = user?.token;

  try {
    const res = await fetchAPI(
      `wallet/getAllTransactions?page=${page}&limit=${limit}`,
      "GET",
      null,
      token
    );

    return res;
  } catch (error) {
    throw new Error(error);
  }
}
export async function getUserTransactionService(phone, page = 1, limit = 20) {
  const user = JSON.parse(sessionStorage.getItem("user"));

  if (!user || !user.token) {
    throw new Error("User not logged in or token missing");
  }

  if (!phone) {
    throw new Error("Phone number is required for search");
  }

  const { token } = user;

  const data = { phone };

  try {
    const response = await fetchAPI(
      `wallet/getUserTransactions?page=${page}&limit=${limit}`,
      "POST",
      data,
      token
    );

    if (!response.status) {
      throw new Error(response.message || "Failed to fetch transactions");
    }

    return response;
  } catch (error) {
    throw new Error(
      error.message || "Something went wrong while fetching transactions"
    );
  }
}
