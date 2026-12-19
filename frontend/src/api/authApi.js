import axiosClient from "./axiosClient";

export const loginAdminRequest = async (credentials) => {
  const { data } = await axiosClient.post("/auth/login", credentials);
  return data;
};

export const getCurrentAdminRequest = async () => {
  const { data } = await axiosClient.get("/auth/me");
  return data;
};
