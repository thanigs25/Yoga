import axiosClient from "./axiosClient";

export const createStudentRequest = async (payload) => {
  const { data } = await axiosClient.post("/students", payload);
  return data;
};

export const getStudentsRequest = async (params = {}) => {
  const { data } = await axiosClient.get("/students", { params });
  return data;
};

export const getStudentByIdRequest = async (id) => {
  const { data } = await axiosClient.get(`/students/${id}`);
  return data;
};

export const updateStudentRequest = async (id, payload) => {
  const { data } = await axiosClient.put(`/students/${id}`, payload);
  return data;
};

export const deleteStudentRequest = async (id) => {
  const { data } = await axiosClient.delete(`/students/${id}`);
  return data;
};

export const getDashboardStatsRequest = async () => {
  const { data } = await axiosClient.get("/students/stats");
  return data;
};
