import { createApp } from "vue";
import "./style/index.scss";
import ElementPlus from "element-plus";
import "cesium/Build/Cesium/Widgets/widgets.css";
import App from "./App.vue";
import "element-plus/dist/index.css";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/theme-chalk/dark/css-vars.css";

const app = createApp(App);
app.use(ElementPlus, { locale: zhCn });
app.mount("#app");
