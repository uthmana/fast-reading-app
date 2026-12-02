import { fetchData } from "../../lib/fetchData/fetchData";

export const getCategoryOptions = async () => {
  try {
    const resData = await fetchData({
      apiPath: "/api/category?studygroup=true",
    });
    const res = resData
      ?.map((item: { title: string; id: string }) => {
        return { name: item.title, value: item.id };
      })
      ?.sort((a: any, b: any) => a.name.localeCompare(b.name, "tr"));
    return res;
  } catch (error) {
    console.error(error);
    return;
  }
};
export const getExerciseOptions = async () => {
  try {
    const resData = await fetchData({ apiPath: "/api/exercises" });
    const res = resData?.map((item: { title: string; id: string }) => {
      return { name: item.title, value: item.id };
    });
    return res;
  } catch (error) {
    console.error(error);
    return;
  }
};
export const getTeacherOptions = async () => {
  try {
    const resData = await fetchData({
      apiPath: `/api/teachers?subscriber-options=true`,
    });
    const res = resData?.map(
      (item: { title: string; id: string; user: any }) => {
        return { name: item.user.name, value: item.id };
      },
    );
    return res;
  } catch (error) {
    console.error(error);
    return;
  }
};
export const getTeacherOptionsById = async (id: number) => {
  try {
    const query = encodeURIComponent(
      JSON.stringify({
        subscriberId: id,
      }),
    );
    const resData = await fetchData({
      apiPath: `/api/teachers?where=${query}`,
    });
    const res = resData?.map((item: { id: string; user: any }) => {
      return { name: item.user.name, value: item.id };
    });
    return res;
  } catch (error) {
    console.error(error);
    return;
  }
};
export const getClassOptions = async () => {
  try {
    const resData = await fetchData({
      apiPath: `/api/classes?subscriber-options=true`,
    });
    const res = resData?.map((item: { id: string; name: any }) => {
      return { name: item.name, value: item.id };
    });
    return res;
  } catch (error) {
    console.error(error);
    return;
  }
};
export const getClassOptionsById = async (id: number) => {
  try {
    const query = encodeURIComponent(
      JSON.stringify({
        subscriberId: id,
      }),
    );
    const resData = await fetchData({
      apiPath: `/api/classes?where=${query}&subscriber=true`,
    });
    const res = resData?.map((item: { id: string; name: any }) => {
      return { name: item.name, value: item.id };
    });
    return res;
  } catch (error) {
    console.error(error);
    return;
  }
};
export const getSubscriberOptions = async () => {
  try {
    const resData = await fetchData({
      apiPath: `/api/subscribers`,
    });
    const res = resData?.map((item: { id: string; users: any }) => {
      return { name: item.users?.[0].name, value: item.id };
    });
    return res;
  } catch (error) {
    console.error(error);
  }
};
