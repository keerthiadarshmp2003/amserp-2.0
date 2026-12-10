import React from "react";
import { Provider } from "react-redux";
import store from "@/redux/store";
import RolesManagementList from "./RolesList";

export default function RolesRemote(props: any) {
  return (
    <Provider store={store}>
      <RolesManagementList {...props} />
    </Provider>
  );
}
