import { HomeView } from "./view/home-view";
import { useHomeController } from "./controller/use-home-controller";
import type { MetaFunction } from "react-router";

export const meta: MetaFunction = () => {
  return [
    { title: "Salt Daddy | Home" },
    { name: "description", content: "Welcome to Salt Daddy, a scalable React Router app." },
  ];
};

export default function HomePage() {
  const { resources } = useHomeController();
  
  return <HomeView resources={resources} />;
}
