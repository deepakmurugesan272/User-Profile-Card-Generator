import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Send profile form data to the Flask backend and return the formatted profile.
 * Throws a normalized error object containing message and field-level errors.
 */
export async function generateProfile(payload) {
  try {
    const response = await apiClient.post("/api/generate-profile", payload);
    if (!response.data?.success || !response.data?.profile) {
      throw {
        message: "Unexpected response format from the server.",
        fieldErrors: {},
      };
    }
    return response.data.profile;
  } catch (error) {
    if (error.response) {
      const { data, status } = error.response;
      throw {
        status,
        message:
          data?.message ||
          "The server rejected the submitted profile details.",
        fieldErrors: data?.errors || {},
      };
    }

    if (error.request) {
      throw {
        status: 0,
        message:
          "Unable to reach the Flask backend at " +
          API_BASE_URL +
          ". Make sure the Python server is running on port 5000.",
        fieldErrors: {},
      };
    }

    throw {
      status: 0,
      message: error.message || "An unexpected error occurred.",
      fieldErrors: {},
    };
  }
}
