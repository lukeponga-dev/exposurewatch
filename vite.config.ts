import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import nodeAdapter from "@sveltejs/adapter-node";
import vercelAdapter from "@sveltejs/adapter-vercel";

export default defineConfig(({ command }) => ({
  logLevel: command === "build" ? "warn" : "info",
  plugins: [
    {
      name: "patch-window-fetch",
      transform(code, id) {
        if (id.includes("fetcher.js")) {
          let patched = code.replace(
            /window\.fetch\s*=\s*\(([^)]+)\)\s*=>\s*\{/g,
            "try { window.fetch = ($1) => {",
          );
          // Now add catch blocks after each assignment
          patched = patched.replace(
            /return native_fetch\(input,\s*init\);\s*\};/g,
            "return native_fetch(input, init);\n\t};\n\t} catch (e) {}",
          );
          return {
            code: patched,
            map: null,
          };
        }
      },
    },
    sveltekit({
      adapter: process.env.VERCEL ? vercelAdapter() : nodeAdapter(),
    }),
  ],
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
    watch: {
      ignored: [
        "**/.svelte-kit/generated/shared/**",
        "**/.svelte-kit/output/**",
      ],
    },
  },
}));
