import { fetchAPI } from "../utils/fetchRequest";

export async function BetsService(page = 1, limit = 20) {
  const user = JSON.parse(sessionStorage.getItem("user"));

  if (!user || !user.token) {
    throw new Error("User not logged in or token missing");
  }

  const token = user.token;

  try {
    const response = await fetchAPI(
      `analytics/getWinLosses?page=${page}&limit=${limit}`,
      "GET",
      null,
      token
    );

    if (!response.status) {
      throw new Error(response.message || "Failed to fetch bets data");
    }

    return response;
  } catch (error) {
    throw new Error(
      error.message || "Something went wrong while fetching bets"
    );
  }
}

export async function getWinLossesByPhone(phone, page = 1, limit = 10) {
  const user = JSON.parse(sessionStorage.getItem("user"));

  if (!user || !user.token) {
    throw new Error("User not logged in or token missing");
  }

  if (!phone) {
    throw new Error("Phone number is required for search");
  }

  const { token } = user;

  const data = { phone, page, limit }; // Include pagination params

  try {
    const response = await fetchAPI(
      `analytics/getWinLossesByPhone`,
      "POST",
      data,
      token
    );

    if (!response.status) {
      throw new Error(response.message || "Failed to fetch bets");
    }
    return response;
  } catch (error) {
    throw new Error(
      error.message || "Something went wrong while fetching bets"
    );
  }
}
