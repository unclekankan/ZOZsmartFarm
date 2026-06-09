import { createApp } from "vue";
import "ol/ol.css";
import "./style/index.scss";
import ElementPlus from "element-plus";
import "cesium/Build/Cesium/Widgets/widgets.css";
import App from "./App.vue";
import { createPinia } from "pinia";
import "element-plus/dist/index.css";
import zhCn from "element-plus/es/locale/lang/zh-cn";
// import "element-plus/theme-chalk/dark/css-vars.css"; // Removed because file not found
import router from "./router/router";

const pinia = createPinia();
const app = createApp(App);
app.use(ElementPlus, { locale: zhCn });
app.use(pinia);
app.use(router);
app.mount("#app");
