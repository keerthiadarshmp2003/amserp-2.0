import React from "react";
import { Provider } from "react-redux";
import store from "@/redux/store";
import SchoolList from "./SchoolList";

export default function SchoolRemote(props: any) {
  return (
    <Provider store={store}>
      <SchoolList {...props} />
    </Provider>
  );
}
