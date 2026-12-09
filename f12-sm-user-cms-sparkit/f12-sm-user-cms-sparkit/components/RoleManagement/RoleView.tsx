import { fetchModulesList } from "@/redux/slice/role-management/moduleListSlice";

import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  Tab,
  Tabs,
} from "@mui/material";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import RemoteThumbanailShimmer from "../RemoteService/RemoteThumbanailShimmer";
import { fetchPermissionList } from "@/redux/slice/role-management/permissionListSlice";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import Loading from "../Utilities/Loading";
import RemoteButton from "../RemoteService/RemoteButton";

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

function RolePermission({ label, isSelected, index, handleCheck, item }: any) {
  const [checkedState, setCheckedState] = useState(Boolean(isSelected));
  const [selectedPermission, setSelectedPermission] = useState<any>([]);

  const handleCheckboxChange = (value: any) => {
    setCheckedState(value);
  };

  const handlePermissionChange = (permission: any) => {
    setSelectedPermission((prevSelectedPermissions: any) => {
      if (prevSelectedPermissions.includes(permission)) {
        // Remove permission if it's already selected (unchecked)
        return prevSelectedPermissions.filter((perm: any) => perm !== permission);
      } else {
        // Add permission if it's not already selected (checked)
        return [...prevSelectedPermissions, permission];
      }
    });
  };

  console.log(selectedPermission, "selectedPermission ::::::::::");

  return (
    <>
      <Grid xs={12} sm={6} md={6} item key={index}>
        <div className="bg-gray-200 p-2 rounded-[10px]">
          <FormControlLabel
            control={
              <Checkbox
                checked={selectedPermission.includes(item)} //{checkedState}
                onChange={(e, v) => handlePermissionChange(item)} // handleCheckboxChange(checked)}
                color="primary"
                className="custom-checkbox text-[10px]"
              />
            }
            label={
              <span className="text-black text-[12px]">{`${
                label ?? ""
              } `}</span>
            }
          />
        </div>
      </Grid>
    </>
  );
}

export default function RoleView({
  session,
  roleId,
  handleClose,
  handleLoadApi,
  id,
}: any) {
  /// state ::::
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const tabsNumber: any = Number(router?.query?.tab) === 1 ? 1 : 0;
  const [tabs, setTabs] = useState(tabsNumber);

  /// redux :::::
  const modules = useSelector((state: any) => state.modulesStoreList.data);
  const status = useSelector((state: any) => state.modulesStoreList.status);

  const permissions = useSelector(
    (state: any) => state.permissionStoreList.data
  );

  /// function ::::
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
  };

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  const Menu = [
    {
      name: "Organization",
      permission: {
        edit: false,
        delete: false,
        view: true,
      },
    },
    {
      name: "Staff",
      permission: {
        add: true,
        edit: false,
        delete: false,
        view: true,
        fileUpload: false,
      },
    },
    {
      name: "Teacher",
      permission: {
        add: true,
        edit: false,
        delete: false,
        view: true,
        fileUpload: false,
      },
    },
    {
      name: "Advertisement",
      permission: {
        add: true,
        edit: false,
        delete: false,
        view: true,
        fileUpload: false,
      },
    },
    { name: "School Bus" },
  ];

  const getModules = () => {
    dispatch(
      fetchModulesList({
        session,
        roleId,
      })
    );
  };

  const getPermissions = () => {
    dispatch(
      fetchPermissionList({
        session,
        roleId,
        modName: modules[tabs].name,
      })
    );
  };

  const savePermission = () => {};

  /// redux call ::::::
  useEffect(() => {
    getModules();
  }, []);

  useEffect(() => {
    if (modules.length > 0) {
      getPermissions();
    }
  }, [tabs, modules]);

  return (
    <div className="tw-view-container rounded-[8px] !p-0 !min-h-[82vh]">
      {status !== "loading" ? (
        modules.length < 0 ? (
          <></>
        ) : (
          <Box sx={{ width: "100%" }}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <Tabs
                value={tabs}
                //  onChange={handleChange}
                TabIndicatorProps={{
                  sx: {
                    backgroundColor: "#0d9c82",
                  },
                }}
                variant="scrollable"
                scrollButtons
                aria-label="visible arrows tabs example"
              >
                {modules?.map((row: any, index: number) => {
                  const Icon = row.icon;
                  return (
                    <Tab
                      key={index}
                      sx={{
                        textTransform: "none",
                        color: tabs === index ? "#0d9c82" : "black",
                        "&.Mui-selected": {
                          color: "#0d9c82",
                        },
                        paddingBottom: "0px",
                      }}
                      label={
                        <CustomTabLabel
                          icon2={Icon ? <Icon /> : null}
                          label={row?.name}
                        />
                      }
                      {...a11yProps(index)}
                    />
                  );
                })}
              </Tabs>
            </Box>
            <Box className="h-full flex flex-col justify-between">
              <Box className="p-5 h-[350px]">
                <Grid container spacing={1}>
                  {permissions.map((row: any, index: number) => {
                    return (
                      <div key={index}>
                        <RolePermission
                          Menu={Menu[tabs].permission}
                          prefix={Menu[tabs].name}
                          label={row.label}
                          index={index}
                          isSelected={row.isSelected}
                          item={row}
                        />
                      </div>
                    );
                  })}
                </Grid>
              </Box>
              <Box className="p-5 !align-bottom">
                <Grid container className="!mt-6">
                  <Grid container className="flex w-full justify-between">
                    <div>
                      {tabs > 0 && (
                        <Button
                          onClick={() => {
                            setTabs(tabs - 1);
                          }}
                          className="tw-button !p-1 !px-4 !text-[#fff] !text-[13px]"
                        >
                          <ChevronLeft className="!mr-3" /> Back
                        </Button>
                      )}
                    </div>
                    {false ? (
                      <Button className=" w-[110px] tw-button !p-1 !px-4 !text-[#fff] !text-[13px]">
                        <Loading />
                      </Button>
                    ) : (
                      <Button
                        onClick={() => {
                          if (tabs < modules.length - 1) {
                            setTabs(tabs + 1);
                          }
                        }}
                        className="tw-button !p-1 !px-4 !text-[#fff] !text-[13px]"
                      >
                        {`${
                          tabs < modules.length - 1 ? "Save & Next" : "Save"
                        }`}{" "}
                        <ChevronRight className="!ml-3" />
                      </Button>
                    )}
                  </Grid>
                </Grid>
              </Box>
            </Box>
          </Box>
        )
      ) : (
        <RemoteThumbanailShimmer className="!m-5" height={500} />
      )}
    </div>
  );
}
