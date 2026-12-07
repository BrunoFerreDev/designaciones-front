import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vue-vendor",
              test: /node_modules[\\/](vue|@vue|vue-router)[\\/]/,
            },
            {
              name: "http-vendor",
              test: /node_modules[\\/]axios[\\/]/,
            },
          ],
        },
      },
    },
  },
});
