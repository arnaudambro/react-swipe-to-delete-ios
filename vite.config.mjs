import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  root: "dev-example",
  test: {
    root: ".",
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
