import type { Resource } from "../types/home.types";

export function useHomeController() {
  const resources: Resource[] = [
    {
      href: "https://reactrouter.com/docs",
      text: "React Router Docs",
      icon: "📚", // Simplified for now, can be svg
    },
    {
      href: "https://rmx.as/discord",
      text: "Join Discord",
      icon: "💬",
    },
  ];

  return {
    resources,
  };
}
