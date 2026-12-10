import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import RemoteBackButton from "../RemoteService/RemoteBackButton";
import RemoteButton from "../RemoteService/RemoteButton";
import { Tooltip } from "@mui/material";
import { Add, Close, DataArray, Delete, Key, Save } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import CreateSettings from "@/network/api/authenticated/settings/CreateSettings";
import UpdateSettings from "@/network/api/authenticated/settings/UpdateSettings";
import { fetchSettingList } from "@/redux/slice/profile/profileListSlice";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import ProfileAction from "./ProfileAction";
import GetProfile from "../../network/api/authenticated/profile/GetProfile";
import UpdateProfile from "../../network/api/authenticated/profile/UpdateProfile";
import { getEffectiveRole } from "@/lib/roles";

interface ProfileData {
  id: string;
  firstName: string;
  lastName?: string;
  email: string;
  roles: string;
  profileImgUrl: string;
}

export default function MyProfile({
  session,
  orgId,
}: {
  session: any;
  orgId: string;
}) {
  const dispatch = useDispatch<any>();
  const effectiveRole = getEffectiveRole(session);
  const canManageOrgSettings =
    effectiveRole === "SUPER_ADMIN" || effectiveRole === "ADMIN";
  const [prefix, setPrefix] = useState<any>("");
  const [value, setValue] = useState<any>("");
  const [isInput, setIsInput] = useState(false);
  const [isClick, setIsClick] = useState(false);
  const [userInfo, setUserInfo] = useState<any>({});
  const [firstName, setFirstName] = useState(userInfo.firstName ?? "");
  const [lastName, setLastName] = useState(userInfo.lastName ?? "");
  const [email, setEmail] = useState(userInfo.email ?? "");
  const [role, setRole] = useState("");

  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
  });

  const settings = useSelector((state: any) => state.settingStoreList.data);

  const editProfile = async () => {
    setModalState({
      title: "Create",
      isOpen: true,
    });
  };

  const handleClose = async () => {
    setModalState({
      isOpen: false,
      title: "",
    });
    getUserInfo();
  };

  const handleFormApi = async (id: any, dataKey: string, dataValue: string) => {
    setIsClick(true);
    if (id) {
      try {
        const api = new UpdateSettings(orgId);
        api.input(id, dataKey ?? prefix, dataValue ?? value);
        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Prefix updated successfully");
          getSettingList();
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong !"
          );
        }
      } catch (error: any) {
        toast.error(error ? error : "Something went wrong !");
      }
    } else {
      try {
        const api = new CreateSettings(orgId);
        api.input(prefix, value);

        const res = await api.fetch(session);
        if (res.success) {
          setIsClick(false);
          toast.success("Prefix created successfully");
          setIsInput(false);
          getSettingList();
        } else {
          setIsClick(false);
          toast.error(
            res.meta.message ? res.meta.message : "Something went wrong!"
          );
        }
      } catch (error: any) {
        await setIsClick(false);
        toast.error(error ? error : "Something went wrong!");
      }
    }
  };

  const saveProfile = async () => {
    try {
      let res = null;
      let modifyRoute = new UpdateProfile(userInfo.id);
      modifyRoute.input(firstName, email);
      res = await modifyRoute.fetch(session);
      if (res.success) {
        toast.info("Profile updated successfully");
      } else {
        toast.error("Something went wrong!");
      }
      getUserInfo();
    } catch (e) {
      toast.error("Something went wrong!");
    }
  };

  const getSettingList = () => {
    if (!session?.accessToken || !orgId || !canManageOrgSettings) return;
    dispatch(fetchSettingList({ session, orgId }));
  };

  const getUserInfo = async () => {
    if (!session?.accessToken) return;
    try {
      const getUser = new GetProfile();
      let res = await getUser.fetch(session);
      if (res.success) {
        const userData: ProfileData = {
          id: res.data.i,
          firstName: res.data.fn,
          lastName: res.data.ln,
          email: res.data.e,
          roles: res.data.roles,
          profileImgUrl: res.data.im,
        };

        setUserInfo(userData);
        setFirstName(userData?.firstName ?? "");
        setLastName(userData?.lastName ?? "");
        setEmail(userData?.email ?? "");
      }
    } catch (error) {
      toast.error("Something went wrong!");
    }
  };

  useEffect(() => {
    getUserInfo();
  }, [session?.accessToken]);

  useEffect(() => {
    getSettingList();
  }, [session?.accessToken, orgId, canManageOrgSettings]);

  return (
    <div className="tw-view-container rounded-[8px] min-h-[95vh] w-100vh]">
      <RemoteBackButton
        title={canManageOrgSettings ? "School Profile" : "My Profile"}
      />
      <div className="flex flex-col md:flex-row justify-between overflow-hidden gap-4">
        <Card
          variant="outlined"
          sx={{
            maxWidth: canManageOrgSettings ? "700px" : "820px",
            width: "100%",
            p: 2.5,
            borderRadius: 2,
          }}
        >
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Personal info
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Customize how your profile information will appear to the networks.
            </Typography>
          </Box>
          <Divider />
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={3}
            sx={{ display: "flex", my: 2 }}
          >
            <Stack direction="column" spacing={1} sx={{ position: "relative" }}>
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <img
                  src={
                    userInfo.profileImgUrl
                      ? userInfo.profileImgUrl
                      : "/images/default.jpg"
                  }
                  loading="lazy"
                  alt="Profile"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>
              <IconButton
                aria-label="upload new picture"
                size="small"
                sx={{
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  position: "absolute",
                  zIndex: 2,
                  borderRadius: "50%",
                  left: 88,
                  top: 88,
                  boxShadow: 1,
                }}
              >
                <EditRoundedIcon fontSize="small" />
              </IconButton>
            </Stack>
            <Stack spacing={1.5} sx={{ flex: 1 }}>
              <Stack spacing={1}>
                <FormLabel sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
                  Name
                </FormLabel>
                <FormControl
                  sx={{
                    display: "flex",
                    flexDirection: { sm: "column", md: "row" },
                    gap: 2,
                  }}
                >
                  <TextField
                    size="small"
                    value={firstName ?? userInfo.firstName ?? ""}
                    fullWidth
                    placeholder="First name"
                    onChange={(e: any) => setFirstName(e.target.value)}
                  />
                  <TextField
                    size="small"
                    placeholder="Last name"
                    className="common-input"
                    fullWidth
                    value={lastName ?? userInfo.lastName ?? ""}
                    onChange={(e: any) => setLastName(e.target.value)}
                  />
                </FormControl>
              </Stack>
              <div className="flex justify-between">
                <FormControl fullWidth>
                  <FormLabel sx={{ fontSize: "0.875rem", fontWeight: 600, mb: 0.5 }}>
                    Email
                  </FormLabel>
                  <TextField
                    size="small"
                    type="email"
                    placeholder="email"
                    className="common-input"
                    value={email ?? userInfo.email ?? ""}
                    onChange={(e: any) => setEmail(e.target.value)}
                  />
                </FormControl>
              </div>
              <div>{/* <CountrySelector /> */}</div>
            </Stack>
          </Stack>
          <Box sx={{ borderTop: "1px solid", borderColor: "divider", mt: 1 }}>
            <CardActions sx={{ justifyContent: "flex-end", pt: 2, px: 0 }}>
              <RemoteButton
                title="Cancel"
                onClick={() => {
                  setFirstName("");
                  setLastName("");
                  setEmail("");
                }}
                className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
                isForm={true}
              />
              <RemoteButton
                isForm={true}
                disabled={
                  firstName?.length > 0 ||
                  lastName?.length > 0 ||
                  email?.length > 0
                    ? false
                    : true
                }
                onClick={saveProfile}
                title="Save"
              />
            </CardActions>
          </Box>
        </Card>
        {canManageOrgSettings && (
        <Card variant="outlined" sx={{ width: "100%", p: 2.5, borderRadius: 2 }}>
          <Box
            sx={{
              mb: 1.5,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div>
              <Typography variant="subtitle1" fontWeight={600}>
                Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Customize your organization settings.
              </Typography>
            </div>
          </Box>
          <Divider />
          <Stack direction="column" spacing={1} sx={{ mt: 2 }}>
            <Stack spacing={3} sx={{ flexGrow: 1 }}>
              <Stack>
                <ul style={{ listStyle: "disc", marginLeft: 28 }}>
                  {isInput && (
                    <li className="mb-4">
                      <div className="flex w-full items-center justify-between pr-4">
                        <Stack direction="row" spacing={2}>
                          <FormControl>
                            <TextField
                              size="small"
                              type="text"
                              placeholder="prefix"
                              style={{ width: "158px" }}
                              value={prefix}
                              onChange={(e: any) => setPrefix(e.target.value)}
                              disabled
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Key fontSize="small" />
                                  </InputAdornment>
                                ),
                              }}
                            />
                          </FormControl>
                          <FormControl>
                            <TextField
                              size="small"
                              type="text"
                              placeholder="value"
                              style={{ width: "158px" }}
                              value={value}
                              onChange={(e: any) => setValue(e.target.value)}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <DataArray fontSize="small" />
                                  </InputAdornment>
                                ),
                              }}
                            />
                          </FormControl>
                        </Stack>
                        <div className="flex items-center h-full">
                          <button
                            onClick={() => {
                              if (prefix && value) {
                                handleFormApi("", "", "");
                              }
                            }}
                            className={`text-white ${
                              prefix && value ? "bg-[#0f9c82]" : "bg-gray-400"
                            } p-2 py-1 rounded-md flex items-center mr-1 `}
                          >
                            <Save />
                          </button>
                          <button
                            onClick={() => setIsInput(false)}
                            className={`text-white bg-red-700 p-2 py-1 rounded-md flex items-center `}
                          >
                            <Close />
                          </button>
                        </div>
                      </div>
                    </li>
                  )}
                  {settings && settings?.length > 0 ? (
                    settings?.map((row: any, index: number) => (
                      <ProfileAction
                        key={index}
                        handleFormApi={handleFormApi}
                        row={row}
                        index={index}
                        orgId={orgId}
                        handleApi={getSettingList}
                        session={session}
                      />
                    ))
                  ) : (
                    <p className="text-center mt-4">No Records </p>
                  )}
                </ul>
              </Stack>
            </Stack>
          </Stack>
        </Card>
        )}
      </div>
    </div>
  );
}
