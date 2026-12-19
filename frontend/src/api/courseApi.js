import axiosClient from "./axiosClient";

export const getCoursesRequest = async () => {
  const { data } = await axiosClient.get("/courses");
  return data;
};
