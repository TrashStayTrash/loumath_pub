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

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: "loumath",
    themes: {
      loumath: {
        dark: false,
        colors: {
          background: "#f6f1ff",
          surface: "#ffffff",
          primary: "#7c3aed",
          ink: "#2a1a5e",
          "ink-soft": "#5b4b8a",
          nombres: "#ff5fa2",
          lettres: "#3b82f6",
          mots: "#8b5cf6",
          anglais: "#d946ef",
          crown: "#f5b800",
          "crown-soft": "#fff4cc",
          "crown-ink": "#7a5200",
        },
      },
    },
  },
  defaults: {
    global: { style: "font-family: Nunito Variable, sans-serif;" },
  },
});

createApp(App).use(createPinia()).use(router).use(vuetify).mount("#app");
