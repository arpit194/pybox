import * as React from "react";
import { Outlet } from "@tanstack/react-router";

export function RootRouteComponent() {
  return (
    <React.Fragment>
      <Outlet />
    </React.Fragment>
  );
}
