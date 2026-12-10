import {
  AdminMenuItem,
  GuardianMenuItem,
  MenuItem,
  TeacherMenuItem,
} from "@/components/Utilities/MenuItem";
import { getEffectiveRole } from "@/lib/roles";
import RemoteDrawer from "@/components/RemoteService/RemoteDrawer";
import store from "@/redux/store";
import "react-image-gallery/styles/css/image-gallery.css";
import "@/styles/globals.css";
import "react-toastify/dist/ReactToastify.css";
import { SessionProvider, useSession } from "next-auth/react";
import type { AppProps } from "next/app";
import { usePathname } from "next/navigation";
import { Provider, useDispatch, useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProgressBar from "@/components/Utilities/ProgressBar";
import {
  Button,
  InputAdornment,
  Popper,
  TextField,
  styled,
} from "@mui/material";
import Autocomplete, {
  AutocompleteCloseReason,
  autocompleteClasses,
} from "@mui/material/Autocomplete";
import {
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import student from "./student";
import RemoteButton from "@/components/RemoteService/RemoteButton";
import { Close, EscalatorWarning } from "@mui/icons-material";

interface PopperComponentProps {
  anchorEl?: any;
  disablePortal?: boolean;
  open: boolean;
}

const StyledAutocompletePopper = styled("div")(({ theme }) => ({
  [`& .${autocompleteClasses.paper}`]: {
    boxShadow: "none",
    margin: 0,
    color: "inherit",
    fontSize: 13,
    borderRadius: 20,
    padding: 10,
    marginTop: 10,
  },
}));

function PopperComponent(props: PopperComponentProps) {
  const { disablePortal, anchorEl, open, ...other } = props;
  return open ? <StyledAutocompletePopper {...other} /> : null;
}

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
          Component={Component}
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
  const router = useRouter();
  const role = getEffectiveRole(sessionData);
  const canSearchStudents =
    role === "SUPER_ADMIN" || role === "ADMIN" || role === "TEACHER";
  const drawerMenu =
    role === "SUPER_ADMIN"
      ? AdminMenuItem
      : role === "ADMIN"
      ? MenuItem
      : role === "TEACHER"
      ? TeacherMenuItem
      : GuardianMenuItem;
  const [loading, setLoading] = useState(false);
  const students = useSelector((state: any) => state.studentStoreList.data);
  const [studentId, setStudentId] = useState<any>([]);
  const [studentAllId, setStudentAllId] = useState<any>([]);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const [open, setOpen] = useState(false);
  const [globalSearchState, setGlobalSearchState] = useState<boolean>(false);

  useEffect(() => {
    const handleRouteChangeStart = () => setLoading(true);
    const handleRouteChangeComplete = () => setLoading(false);
    const handleRouteChangeError = () => setLoading(false);

    router.events.on("routeChangeStart", handleRouteChangeStart);
    router.events.on("routeChangeComplete", handleRouteChangeComplete);
    router.events.on("routeChangeError", handleRouteChangeError);

    return () => {
      router.events.off("routeChangeStart", handleRouteChangeStart);
      router.events.off("routeChangeComplete", handleRouteChangeComplete);
      router.events.off("routeChangeError", handleRouteChangeError);
    };
  }, [router.events]);

  const dispatch = useDispatch<any>();

  const getAllStudentList = () => {
    dispatch(
      fetchStudentList({
        session: sessionData,
        orgId: "",
        classId: "",
        divisionId: "",
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  useEffect(() => {
    if (sessionData && canSearchStudents) {
      getAllStudentList();
    }
  }, [search, canSearchStudents]);

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
      },
      undefined,
      { shallow: true }
    );
  };

  const handleGlobalSearch = () => {
    setGlobalSearchState(!globalSearchState);
  };

  return (
    <>
      {globalSearchState && pathname !== "/student" && (
        <div
          className="w-full h-full absolute z-[9] opacity-50 bg-black"
          onClick={handleGlobalSearch}
        ></div>
      )}
      <RemoteDrawer
        menuItem={drawerMenu}
        sessionTitle={role === "SUPER_ADMIN" ? "Spark It (Super Admin)" : "Spark It"}
        title="Spark It"
        isLoginPage={isLoginPage}
        pathname={pathname}
        image={process.env.BASE_URL + "images/logo.png"}
        globalSearchProps={{
          state: globalSearchState,
          handleSearch: handleGlobalSearch,
          className: `z-10`,
          children: (
            <>
              <EscalatorWarning
                sx={{
                  color: "#039c7f",
                  position: "absolute",
                  zIndex: "10",
                  top: "6px",
                  left: "12px",
                }}
              />
              <Autocomplete
                fullWidth
                className="sm:!w-[550px] !w-[200px] cursor-pointer"
                id="student"
                options={students || []}
                getOptionLabel={(option) => option.name || ""}
                onChange={(_event, newValue) => {
                  setStudentAllId(newValue);
                  handleGlobalSearch();
                  if (newValue?.id) {
                    changePage(`/student/${newValue?.id}`);
                  }
                }}
                value={studentId || null}
                onInputChange={(_event, value) => {
                  dispatch(searchforlist(value));
                }}
                filterOptions={(options, { inputValue }) =>
                  options.filter((option) =>
                    option.name.toLowerCase().includes(inputValue.toLowerCase())
                  )
                }
                onOpen={() => {
                  setStudentId([]);
                  setOpen(true);
                  getAllStudentList();
                  dispatch(searchforlist(""));
                }}
                open={open}
                onClose={() => {
                  setOpen(false);
                }}
                renderOption={(props, option) => (
                  <li {...props}>
                    <div
                      className="cursor-pointer"
                      onClick={() => {
                        handleGlobalSearch();
                      }}
                    >
                      <strong>{option.name}</strong>
                      <br />
                      <span>Adm. No: {option.admission}</span>
                      <br />
                      <span>Class: {option.class}</span>
                      <br />
                      <span>Division: {option.batch ?? "--"}</span>
                    </div>
                  </li>
                )}
                PopperComponent={PopperComponent}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    name="student"
                    variant="outlined"
                    placeholder="Search Student"
                    fullWidth
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "50px",
                        backgroundColor: "#ffffff",
                        padding: "10px",
                        "& fieldset": {
                          borderColor: "#039c7f",
                        },
                        "&:hover fieldset": {
                          borderColor: "#039c7f",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#039c7f !important",
                          borderWidth: 3,
                        },
                      },
                      "& .MuiInputLabel-root": {
                        color: "#039c7f",
                      },
                      "& .MuiAutocomplete-listbox": {
                        borderRadius: "8px",
                        marginTop: "4px",
                        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
                      },
                      "& .MuiInputBase-input": {
                        marginLeft: "25px",
                      },
                      "& .MuiInputBase-input::placeholder": {
                        fontSize: "14px",
                        color: "#a0a0a0",
                      },
                    }}
                  />
                )}
              />
            </>
          ),
        }}
      >
        {loading && <ProgressBar />}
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
    </>
  );
}
