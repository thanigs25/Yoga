import axiosClient from "./axiosClient";

const createStudentFormData = (payload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  return formData;
};

export const createStudentRequest = async (payload) => {
  const requestBody = payload.photo
    ? createStudentFormData(payload)
    : payload;
  const { data } = await axiosClient.post("/students", requestBody);
  return data;
};

export const getStudentsRequest = async (params = {}) => {
  const { data } = await axiosClient.get("/students", { params });
  return data;
};

export const exportStudentsRequest = async () => {
  const { data } = await axiosClient.get("/students/export", {
    responseType: "blob",
  });
  return data;
};

export const getStudentByIdRequest = async (id) => {
  const { data } = await axiosClient.get(`/students/${id}`);
  return data;
};

export const getStudentPhotoRequest = async (id) => {
  return axiosClient.get(`/students/${id}/photo`, { responseType: "blob" });
};

export const updateStudentRequest = async (id, payload) => {
  const requestBody = payload.photo
    ? createStudentFormData(payload)
    : payload;
  const { data } = await axiosClient.put(`/students/${id}`, requestBody);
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
