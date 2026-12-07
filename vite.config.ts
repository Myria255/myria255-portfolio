import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // For the special repository "myria255.github.io", keep base: "/".
  // For a regular repository, change this to "/REPOSITORY_NAME/".
  base: "/myria255-portfolio/"
});
