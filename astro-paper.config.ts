import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://anuraganalytics.com/",
    title: "AnuragAnalytics",
    description: "Applied Product & Business Analytics Case Studies, SQL Drills, and Decision Frameworks by Anurag Das.",
    author: "Anurag Das",
    profile: "https://www.linkedin.com/in/anurag-das-893175b6/",
    ogImage: "default-og.jpg",
    lang: "en",
    timezone: "Asia/Kolkata",
    dir: "ltr",
  },
  posts: {
    perPage: 6,
    perIndex: 6,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
      url: "https://github.com/rambodas/anuraganalytics/edit/main/",
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "linkedin", url: "https://www.linkedin.com/in/anurag-das-893175b6/" },
    { name: "github", url: "https://github.com/rambodas" },
  ],
  shareLinks: [
    { name: "linkedin", url: "https://www.linkedin.com/sharing/share-offsite/?url=" },
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "mail", url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
