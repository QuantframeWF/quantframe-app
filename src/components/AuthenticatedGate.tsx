import { Navigate, Outlet } from "react-router-dom";
import { useIsAuthenticated } from "@hooks/useIsAuthenticated.hook";
import React from "react";

type Props = {
  RenderError?: React.ComponentType;
  exclude?: boolean;
  goTo?: string;
  children?: React.ReactNode;
};
const AuthenticatedGate: React.FC<Props> = ({ children = undefined, exclude = false, RenderError = undefined, goTo }) => {
  const authenticated = useIsAuthenticated();
  const isAuthenticated: boolean = exclude ? !authenticated : authenticated;
  if (!isAuthenticated) {
    if (goTo) return <Navigate to={goTo} />;
    if (RenderError) return <RenderError />;
    return <></>;
  }
  return children ? children : <Outlet />;
};
export default AuthenticatedGate;
