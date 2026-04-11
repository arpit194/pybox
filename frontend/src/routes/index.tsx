import { createFileRoute } from "@tanstack/react-router";
import { HomeRouteComponent } from "@/components/Home/HomeRouteComponent";

export const Route = createFileRoute("/")({
  component: HomeRouteComponent,
});
