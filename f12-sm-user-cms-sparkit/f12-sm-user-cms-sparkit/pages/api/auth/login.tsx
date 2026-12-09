import Login from "@/components/Login";
import React from "react";

export default function LoginPage(props: any) {
  return (
    <Login csrfToken={props?.csrfToken} shortCode="" isAssociationLogin="0" />
  );
}
