import * as React from "react";
import { styled, Theme, CSSObject, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import List from "@mui/material/List";
import MenuIcon from "@mui/icons-material/Menu";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import { DrawerProps } from "@/interface/utl";
import { ChevronRight, Logout, Search, StarOutline } from "@mui/icons-material";
import "tailwindcss/tailwind.css";
import { useRouter } from "next/router";
import { signOut } from "next-auth/react";
import UtlModal from "./UtlModal";
import { Menu, useMediaQuery } from "@mui/material";
import UtlGlobalSearch from "./UtlGlobalSearch";

const drawerWidth = 220;

const openedMixin = (theme: Theme, color?: string): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
  background: color ?? "linear-gradient(to right, #3f8679, #03a184)",
  borderColor: "#f4f4f4",
});

const closedMixin = (theme: Theme, color?: string): CSSObject => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
  background: color ?? "linear-gradient(to right, #3f8679, #03a184)",
});

const StyledDrawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open" && prop !== "drawerColor",
})<{ open?: boolean; drawerColor?: string }>(({ theme, open, drawerColor }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme, drawerColor),
    "& .MuiDrawer-paper": openedMixin(theme, drawerColor),
  }),
  ...(!open && {
    ...closedMixin(theme, drawerColor),
    "& .MuiDrawer-paper": closedMixin(theme, drawerColor),
  }),
}));

export default function UtlDrawer({
  children,
  title,
  menuItem,
  image,
  sessionTitle,
  profileImage,
  color,
  isLoginPage,
  pathname,
  globalSearchProps,
}: DrawerProps) {
  const router: any = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [manualOpen, setManualOpen] = React.useState<boolean | null>(null);
  const open = manualOpen !== null ? manualOpen : !isMobile;
  const [commonMenu, setCommonMenu] = React.useState(false);
  const [isMultiMenuOpen, setIsMultiMenuOpen] = React.useState(
    commonMenu ? false : true
  );
  const [logoutModalState, setLogoutModalState] = React.useState<any>({
    isOpenLogout: false,
    titleLogout: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const [globalSearchState, setGlobalSearchState] =
    React.useState<boolean>(false);

  const logout = (id: any) => {
    setLogoutModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to logout?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => handleLogout(),
    });
  };

  const handleLogout = async () => {
    try {
      await signOut();
      window.location.href = `/auth/login`;
      localStorage.setItem("shortCode", "");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleDrawer = () => {
    setManualOpen(!open);
  };

  const changePage = (route: string) => {
    router.push(
      {
        pathname: route,
      },
      undefined,
      { shallow: true }
    );
  };

  return (
    <>
      {!isLoginPage ? (
        <Box>
          {/* <header
            className={`tw-drawer-container  ${
              open ? "ml-[220px]" : "ml-[65px]"
            } `}
          >
            <div className={`tw-drawer-sub-container`}>
              <div className={` flex items-center `}>
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  onClick={handleDrawer}
                  edge="start"
                  sx={{
                    marginRight: 2,
                  }}
                >
                  <MenuIcon />
                </IconButton>
                <p className={`tw-drawer-header-title`}>{sessionTitle}</p>
              </div>
              <div className={`flex items-center `}>
                <div className={`tw-drawer-notification`}>
                  <div
                    className={`bg-[#FF0000] p-[3px] rounded-full absolute right-2 top-3 `}
                  ></div>
                  <Notifications className={`text-[#039c7f] text-[22px] `} />
                </div>
                <img
                  className={`w-[35px] ml-2 rounded-full`}
                  src={` ${
                    profileImage
                      ? profileImage
                      : process.env.BASE_URL + "/images/default.jpg"
                  }`}
                  alt="img"
                />
              </div>
            </div>
          </header> */}
          <StyledDrawer variant="permanent" className="nav-menu" open={open} drawerColor={color}>
            <List>
              <div className={`${open && "flex justify-between"}`}>
                <ListItem
                  className="pl-5 pb-2 cursor-pointer"
                  onClick={handleDrawer}
                  disablePadding
                >
                  <ListItemIcon className={`!text-white tw-drawer-icon`}>
                    <MenuIcon className={`text-[15px]`} />
                  </ListItemIcon>
                </ListItem>
                {router.pathname !== "/student" && (
                  <ListItemIcon
                    className={`!text-white tw-drawer-icon pl-5 pb-2 pr-3 cursor-pointer`}
                    onClick={() => {
                      if (isMobile && open) {
                        setManualOpen(!open);
                      }
                      globalSearchProps?.handleSearch();
                    }}
                  >
                    <Search className={`text-[15px]`} />
                  </ListItemIcon>
                )}
              </div>

              <img
                className={`${
                  open ? "w-[120px]" : "w-[60px]"
                } sm:!-my-4  m-auto rounded-xl`}
                src={` ${
                  image ? image : process.env.BASE_URL + "/images/default.jpg"
                }`}
                alt="img"
              />
              {menuItem.map((item: any, index: number) => {
                const IconComponent = item.icon;
                return (
                  <ListItem
                    onClick={() => {
                      if (!open) {
                        setIsMultiMenuOpen(!isMultiMenuOpen);
                      }
                      if (
                        item?.multiMenu &&
                        !item?.multiMenu.some(
                          (item: any) => item?.url === pathname
                        )
                      ) {
                        if (
                          item?.multiMenu &&
                          item?.multiMenu.some(
                            (item: any) => item?.url === pathname
                          ) &&
                          isMultiMenuOpen
                        ) {
                          setIsMultiMenuOpen(!isMultiMenuOpen);
                        } else {
                          setIsMultiMenuOpen(true);
                        }

                        changePage(item?.multiMenu[0]?.url);
                        setCommonMenu(true);
                      } else {
                        changePage(item.url);
                        setCommonMenu(false);
                      }
                    }}
                    key={index}
                    disablePadding
                    className={open ? "menu-list" : ""}
                    sx={{
                      display: "block",
                      backgroundColor:
                        open &&
                        (item?.multiMenu
                          ? item?.multiMenu.some(
                              (item: any) => item?.url === pathname
                            )
                          : pathname === item?.url)
                          ? "#f4f4f4"
                          : "transparent",
                    }}
                  >
                    <ListItemButton
                      className={`tw-menu-container ${
                        open ? "initial" : "center"
                      }  ${
                        open &&
                        (item?.multiMenu
                          ? item?.multiMenu.some(
                              (item: any) => item?.url === pathname
                            )
                          : pathname === item?.url) &&
                        "menu-list-active act"
                      }
                      ${
                        !open &&
                        (item?.multiMenu
                          ? item?.multiMenu.some(
                              (item: any) => item?.url === pathname
                            )
                          : pathname === item?.url) &&
                        "menu-list-mobile-active"
                      }
                      ${
                        item.multiMenu &&
                        isMultiMenuOpen &&
                        "after:!top-[156px]"
                      }
                      `}
                    >
                      <ListItemIcon
                        className={`${
                          (
                            item?.multiMenu
                              ? item?.multiMenu.some(
                                  (item: any) => item?.url === pathname
                                )
                              : pathname === item?.url
                          )
                            ? "!text-[#039c7f]"
                            : "!text-white"
                        } tw-drawer-icon ${open ? "mr-[14px]" : "ml-auto"}`}
                      >
                        <IconComponent className={`text-[15px]`} />
                      </ListItemIcon>
                      <p
                        className={`${
                          (
                            item?.multiMenu
                              ? item?.multiMenu.some(
                                  (item: any) => item?.url === pathname
                                )
                              : pathname === item?.url
                          )
                            ? "!text-[#039c7f]"
                            : "!text-white"
                        } text-[15px] flex ${
                          open ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        {item.text}
                      </p>
                      {item.multiMenu && (
                        <ChevronRight
                          onClick={() => setIsMultiMenuOpen(!isMultiMenuOpen)}
                          className={`${
                            (
                              item?.multiMenu
                                ? item?.multiMenu.some(
                                    (item: any) => item?.url === pathname
                                  )
                                : pathname === item?.url
                            )
                              ? "!text-[#039c7f]"
                              : "!text-white"
                          } !text-[#039c7f] cursor-pointer !ml-auto chevron-right ${
                            item.multiMenu &&
                            item?.multiMenu.some(
                              (item: any) => item?.url === pathname
                            ) &&
                            isMultiMenuOpen &&
                            "open"
                          }`}
                        />
                      )}
                    </ListItemButton>

                    {open ? (
                      item.multiMenu &&
                      item?.multiMenu.some(
                        (item: any) => item?.url === pathname
                      ) &&
                      isMultiMenuOpen && (
                        <div
                          className={`tw-submenu ${
                            item.multiMenu && isMultiMenuOpen ? "open" : ""
                          }`}
                        >
                          {item.multiMenu &&
                            isMultiMenuOpen &&
                            item.multiMenu.map(
                              (subItem: any, subIndex: number) => {
                                const SubIconComponent = subItem.icon;
                                return (
                                  <ListItemButton
                                    key={subIndex}
                                    onClick={() => changePage(subItem.url)}
                                    className={`tw-menu-mini-container ${
                                      open &&
                                      item?.multiMenu.some(
                                        (item: any) => item?.url === pathname
                                      ) &&
                                      "menu-list-active act "
                                    }
                                ${
                                  item?.multiMenu.some(
                                    (item: any) => item?.url === pathname
                                  ) && "menu-list-mobile-active"
                                }
                                !pl-[40px]`}
                                  >
                                    <ListItemIcon
                                      className={`${
                                        item?.multiMenu.some(
                                          (item: any) => item?.url === pathname
                                        )
                                          ? "!text-[#039c7f]"
                                          : "!text-white"
                                      } tw-drawer-icon mr-[10px]`}
                                    >
                                      <SubIconComponent
                                        className={`text-[12px] !w-[20px] !h-[20px] `}
                                      />
                                    </ListItemIcon>
                                    <p
                                      className={`${
                                        item?.multiMenu.some(
                                          (item: any) => item?.url === pathname
                                        )
                                          ? "!text-[#039c7f]"
                                          : "!text-white"
                                      } text-[12px] flex opacity-100`}
                                    >
                                      {subItem.text}
                                    </p>
                                    {subItem?.url === pathname && (
                                      <StarOutline
                                        className={`text-[12px] text-[#2fb13c] !w-[10px] !h-[10px] !relative !-top-[5px] !-right-[5px]`}
                                      />
                                    )}
                                  </ListItemButton>
                                );
                              }
                            )}
                        </div>
                      )
                    ) : (
                      <Menu
                        id="demo-positioned-menu"
                        aria-labelledby="demo-positioned-button"
                        open={
                          item.multiMenu &&
                          item?.multiMenu.some(
                            (item: any) => item?.url === pathname
                          ) &&
                          isMultiMenuOpen
                        }
                        anchorOrigin={{
                          vertical: "top",
                          horizontal: "left",
                        }}
                        transformOrigin={{
                          vertical: "top",
                          horizontal: "left",
                        }}
                        PaperProps={{
                          style: {
                            marginTop: "100px",
                            marginLeft: "50px",
                          },
                        }}
                        className="tw-mini-mobile-menu"
                      >
                        {item.multiMenu &&
                          isMultiMenuOpen &&
                          item.multiMenu.map(
                            (subItem: any, subIndex: number) => {
                              const SubIconComponent = subItem.icon;
                              return (
                                <>
                                  <ListItemButton
                                    key={subIndex}
                                    onClick={() => {
                                      changePage(subItem.url);
                                      setIsMultiMenuOpen(false);
                                    }}
                                    className={`tw-menu-mini-container ${
                                      open &&
                                      item?.multiMenu.some(
                                        (item: any) => item?.url === pathname
                                      ) &&
                                      "menu-list-active act "
                                    }
                                ${
                                  item?.multiMenu.some(
                                    (item: any) => item?.url === pathname
                                  ) && "menu-list-mobile-active"
                                }
                                `}
                                  >
                                    <ListItemIcon
                                      className={`${
                                        item?.multiMenu.some(
                                          (item: any) => item?.url === pathname
                                        )
                                          ? "!text-[#039c7f]"
                                          : "!text-white"
                                      } tw-drawer-icon mr-[10px]`}
                                    >
                                      <SubIconComponent
                                        className={`text-[12px] !w-[20px] !h-[20px] `}
                                      />
                                    </ListItemIcon>
                                    <p
                                      className={`${
                                        item?.multiMenu.some(
                                          (item: any) => item?.url === pathname
                                        )
                                          ? "!text-[#039c7f]"
                                          : "!text-white"
                                      } text-[12px] flex opacity-100`}
                                    >
                                      {subItem.text}
                                    </p>
                                    {subItem?.url === pathname && (
                                      <StarOutline
                                        className={`text-[12px] text-[#2fb13c] !w-[10px] !h-[10px] !relative !-top-[5px] !-right-[5px]`}
                                      />
                                    )}
                                  </ListItemButton>
                                </>
                              );
                            }
                          )}
                      </Menu>
                    )}
                  </ListItem>
                );
              })}

              <ListItem
                onClick={logout}
                disablePadding
                className="menu-list"
                sx={{
                  display: "block",
                  backgroundColor: "transparent",
                }}
              >
                <ListItemButton
                  className={`tw-menu-container ${
                    open ? "initial" : "center"
                  }  `}
                >
                  <ListItemIcon
                    className={` tw-drawer-icon ${
                      open ? "mr-[14px]" : "m-auto"
                    }`}
                  >
                    <Logout className={`text-[15px]`} />
                  </ListItemIcon>
                  <p
                    className={` text-[15px] flex ${
                      open ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    Logout
                  </p>
                </ListItemButton>
              </ListItem>
            </List>
          </StyledDrawer>

          <Box
            component="main"
            className={open ? "sm:ml-[220px]" : "ml-[55px]"}
            sx={{ flexGrow: 1, p: 2 }}
          >
            {children ?? <></>}
          </Box>
          {router.pathname !== "/student" && (
            <UtlGlobalSearch
              filter={globalSearchProps?.state}
              className={`${globalSearchProps?.className} ${
                !open && "sm:!left-[99px]"
              }`}
              handleSearch={globalSearchProps?.handleSearch}
            >
              {globalSearchProps?.children}
            </UtlGlobalSearch>
          )}
        </Box>
      ) : (
        <div>{children ?? <></>}</div>
      )}
      <UtlModal
        open={logoutModalState.isOpenDelete}
        modalTitle={logoutModalState.titleDelete}
        modalBody={logoutModalState.body}
        width={"xs"}
        okText={logoutModalState.btnTxt}
        closeText={logoutModalState.cancelTxt}
        handleClose={() =>
          setLogoutModalState({ ...logoutModalState, isOpenDelete: false })
        }
        handleOK={() => logoutModalState.handleSubmit()}
      />
    </>
  );
}
