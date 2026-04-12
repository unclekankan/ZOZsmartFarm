import { defineStore } from "pinia";
import { ref } from "vue";
import type { SceneContent } from "./type";

export const useSenceStore = defineStore("sence", () => {
  let scence = ref(0);
  let content = ref<SceneContent>({
    name: "",
    code: "",
    baseName: "",
    area: 0,
    crop: "",
    moisture: 0,
    temperature: 0,
  });
  let location = ref("");

  const changeScence = (num: number) => {
    scence.value = num;
  };

  const setContent = (payload: Partial<SceneContent>) => {
    content.value = {
      ...content.value,
      ...payload,
    };
  };

  return {
    scence,
    changeScence,
    content,
    setContent,
    location,
  };
});
