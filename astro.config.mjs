// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://viocode.elicon.io",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "Viocode",
      description:
        "Open-source Agentic Development Environment for orchestrating AI coding agents across your repositories.",
      logo: {
        src: "./src/assets/logo.svg",
        alt: "Viocode",
      },
      favicon: "/favicon.svg",
      customCss: [
        "@fontsource/ibm-plex-sans/400.css",
        "@fontsource/ibm-plex-sans/500.css",
        "@fontsource/ibm-plex-sans/600.css",
        "@fontsource/ibm-plex-sans/700.css",
        "@fontsource/ibm-plex-mono/400.css",
        "@fontsource/ibm-plex-mono/500.css",
        "./src/styles/starlight.css",
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/elicondigital/viocode",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/elicondigital/viocode-website/edit/main/",
      },
      lastUpdated: false,
      pagination: true,
      credits: false,
      head: [
        {
          tag: "meta",
          attrs: { property: "og:image", content: "https://viocode.elicon.io/og.png" },
        },
        {
          tag: "meta",
          attrs: { property: "og:image:width", content: "1200" },
        },
        {
          tag: "meta",
          attrs: { property: "og:image:height", content: "630" },
        },
        {
          tag: "meta",
          attrs: { name: "twitter:card", content: "summary_large_image" },
        },
        {
          tag: "meta",
          attrs: { name: "twitter:image", content: "https://viocode.elicon.io/og.png" },
        },
        {
          tag: "link",
          attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        },
        {
          tag: "script",
          content:
            "document.documentElement.dataset.theme='dark';try{localStorage.setItem('starlight-theme','dark')}catch(e){}",
        },
      ],
      sidebar: [
        {
          label: "Start",
          items: [
            { label: "Introduction", slug: "docs" },
            { label: "Concepts", slug: "docs/concepts" },
            { label: "Quick start", slug: "docs/quick-start" },
          ],
        },
        {
          label: "Run Viocode",
          items: [
            { label: "Self-hosting", slug: "docs/self-hosting" },
            { label: "Hosted deployment", slug: "docs/hosted" },
            { label: "Configuration", slug: "docs/configuration" },
            { label: "Auth", slug: "docs/auth" },
            { label: "Workspaces and organizations", slug: "docs/workspaces" },
            { label: "Settings", slug: "docs/settings" },
          ],
        },
        {
          label: "Work",
          items: [
            { label: "Projects", slug: "docs/projects" },
            { label: "Boards", slug: "docs/boards" },
            { label: "Workflows and cards", slug: "docs/workflows-and-cards" },
            { label: "Rooms and chat", slug: "docs/rooms-and-chat" },
          ],
        },
        {
          label: "Agents",
          items: [
            { label: "Agents and providers", slug: "docs/agents-and-providers" },
            { label: "Roles and handoffs", slug: "docs/roles-and-handoffs" },
            { label: "Memory and Qdrant", slug: "docs/memory" },
            { label: "Agent directives", slug: "docs/directives" },
          ],
        },
        {
          label: "Factory",
          items: [
            { label: "Local runner", slug: "docs/local-runner" },
            { label: "Worktrees", slug: "docs/worktrees" },
            { label: "Diffs and guardrails", slug: "docs/diffs-and-guardrails" },
            { label: "GitHub, Bitbucket, and Jira", slug: "docs/integrations" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Architecture", slug: "docs/architecture" },
            { label: "HTTP API", slug: "docs/api" },
            { label: "WebSocket protocol", slug: "docs/websocket" },
            { label: "Development", slug: "docs/development" },
            { label: "Troubleshooting", slug: "docs/troubleshooting" },
          ],
        },
      ],
    }),
  ],
});
