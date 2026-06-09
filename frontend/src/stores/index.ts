import { defineStore } from "pinia";
import { ref, shallowRef } from "vue";
import type { SceneContent } from "./type";
import type { Viewer } from "cesium";
import SnowEffect from "../utils/weather/snow";
import RainEffect from "../utils/weather/rain";
import FogEffect from "../utils/weather/fog";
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
    status: "",
  });
  let location = ref("");
  let currentWeather = ref<"snow" | "rain" | "fog" | "clear">("clear");
  let cesiumViewer = shallowRef<Viewer | null>(null);
  let olMap = shallowRef<any>(null);
  let myLayer: any = [];
  let snowEffect: InstanceType<typeof SnowEffect> | null = null;
  let rainEffect: InstanceType<typeof RainEffect> | null = null;
  let fogEffect: InstanceType<typeof FogEffect> | null = null;
  function setViewer(viewer: Viewer) {
    cesiumViewer.value = viewer;
    if (viewer) {
      snowEffect = new SnowEffect();
      rainEffect = new RainEffect();
      fogEffect = new FogEffect();
      snowEffect.init(viewer);
      rainEffect.init(viewer);
      fogEffect.init(viewer);
      // 初始化时默认隐藏所有天气效果
      snowEffect.show(false);
      rainEffect.show(false);
      fogEffect.show(false);
    }
  }
  function setOlMap(map: any) {
    olMap.value = map;
  }
  function getOlMap() {
    return olMap.value;
  }
  function getViewer() {
    return cesiumViewer.value;
  }
  const changeScence = (num: number) => {
    scence.value = num;
  };
  const changeweather = (weather: "snow" | "rain" | "fog" | "clear") => {
    currentWeather.value = weather;
    // 确保实例已初始化
    if (!snowEffect || !rainEffect || !fogEffect) return;
    // 先全部隐藏
    snowEffect.show(false);
    rainEffect.show(false);
    fogEffect.show(false);
    // 根据选择显示对应的效果
    switch (weather) {
      case "snow":
        snowEffect.show(true);
        break;
      case "rain":
        rainEffect.show(true);
        break;
      case "fog":
        fogEffect.show(true);
        break;
      case "clear":
        // 已经全部隐藏，无需额外操作
        break;
    }
  };
  const setContent = (payload: Partial<SceneContent>) => {
    content.value = {
      ...content.value,
      ...payload,
      status: payload.status || content.value.status, // 确保status字段不会被意外覆盖
    };
  };
  let mode = ref<"2D" | "3D">("2D");
  const setMode = (m: "2D" | "3D") => {
    mode.value = m;
  };
  let activeSource = ref<string>(
    mode.value === "2D" ? "tianditu_vector" : "tianditu_satellite",
  );
  return {
    scence,
    changeScence,
    content,
    setContent,
    location,
    mode,
    myLayer,
    setMode,
    getViewer,
    setOlMap,
    getOlMap,
    setViewer,
    currentWeather,
    changeweather,
    activeSource,
  };
});
