import { createApp } from "vue";
import { createPinia } from "pinia";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import "vuetify/styles";
import "@mdi/font/css/materialdesignicons.css";
import "./assets/fonts/fonts.css";
import App from "./App.vue";
import { router } from "./router";
import { LOUMATH_THEME_NAME, loumathTheme } from "./theme/loumathTheme";

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: LOUMATH_THEME_NAME,
    themes: { [LOUMATH_THEME_NAME]: loumathTheme },
  },
  defaults: {
    global: { style: "font-family: Nunito Variable, sans-serif;" },
  },
});

createApp(App).use(createPinia()).use(router).use(vuetify).mount("#app");
