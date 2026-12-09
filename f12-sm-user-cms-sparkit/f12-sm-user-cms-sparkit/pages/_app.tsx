import { AdminMenuItem, MenuItem } from "@/components/MenuItem";
import RemoteDrawer from "@/components/RemoteService/RemoteDrawer";
import store from "@/redux/store";
import "@/styles/globals.css";
import { SessionProvider, useSession } from "next-auth/react";
import type { AppProps } from "next/app";
import { usePathname } from "next/navigation";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}: AppProps) {
  const pathname: any = usePathname();
  const isLoginPage: boolean =
    pathname &&
    (pathname === "/auth/login" || pathname.includes("school/login"));

  return (
    <Provider store={store}>
      <SessionProvider session={session}>
        <ComponentWrapper
          Component={Component} // Pass Component as prop to ComponentWrapper
          session={session}
          pathname={pathname}
          isLoginPage={isLoginPage}
          {...pageProps}
        />
      </SessionProvider>
    </Provider>
  );
}

function ComponentWrapper({
  Component,
  session,
  pathname,
  isLoginPage,
  ...pageProps
}: {
  Component: any; // Define Component prop type
  session: any;
  pathname: any;
  isLoginPage: boolean;
  pageProps: any;
}) {
  const { data: sessionData }: any = useSession();

  // const isAdmin = sessionData?.roles?.toString() === "SUPER_ADMIN";
  const isAdmin = !true;

  return (
    <RemoteDrawer
      menuItem={isAdmin ? AdminMenuItem : MenuItem}
      sessionTitle={"School Management"}
      title="School Management"
      isLoginPage={isLoginPage}
      image={process.env.BASE_URL + "/images/logo.png"}
      pathname={pathname}
    >
      <Component {...pageProps} />
      <ToastContainer
        position="bottom-center"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        draggable
        pauseOnHover={false}
      />
    </RemoteDrawer>
  );
}
