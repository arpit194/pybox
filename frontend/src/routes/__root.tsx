import { createRootRoute } from "@tanstack/react-router";
import { RootRouteComponent } from "@/components/Root/RootRouteComponent";

export const Route = createRootRoute({
  component: RootRouteComponent,
});
