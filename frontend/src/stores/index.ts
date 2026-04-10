import { defineStore } from "pinia";
import { ref } from "vue";
export const useSenceStore = defineStore("sence", () => {
  let scence = ref(0);
  const changeScence = (num: number) => {
    scence.value = num;
  };
  return { scence, changeScence };
});
