import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    starlight({
      title: "alouette",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/christophehurpeau/alouette",
        },
      ],
      head: [
        {
          tag: "link",
          attrs: {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Chivo+Mono:wght@100..900&family=Sora:wght@100..800&display=swap",
          },
        },
      ],
      customCss: ["./src/styles/alouette.css"],
      sidebar: [
        { label: "Getting started", link: "/" },
        // Generated from the skills shipped to AI agents (scripts/prepare.ts).
        { label: "Guides", items: [{ autogenerate: { directory: "guides" } }] },
        {
          label: "Components",
          items: [{ autogenerate: { directory: "components" } }],
        },
        {
          label: "Storybook",
          link: "/storybook/",
          attrs: { target: "_blank" },
        },
      ],
    }),
  ],
});
