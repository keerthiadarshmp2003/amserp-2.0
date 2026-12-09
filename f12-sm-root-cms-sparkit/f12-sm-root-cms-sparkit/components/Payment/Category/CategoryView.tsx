import { useEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { useDispatch, useSelector } from "react-redux";
import { Box, Divider, Grid, Tab, Tabs } from "@mui/material";
import { CategoryViewProps } from "@/interface/category/category";
import RemoteThumbanailShimmer from "../../RemoteService/RemoteThumbanailShimmer";
import {
  Category,
  ContentPaste,
  CreditCardOff,
  GroupWork,
  LensBlur,
  MeetingRoom,
  Print,
  Receipt,
} from "@mui/icons-material";
import { fetchCategoryView } from "@/redux/slice/category/categoryViewSlice";
import capitalizeFirstLetter from "../../Utilities/CapitalizeFirstLetter";
import RemoteBackButton from "../../RemoteService/RemoteBackButton";
import RemoteModal from "../../RemoteService/RemoteModal";
import FileView from "../../Utilities/FileView";
import SubCategoryList from "./Subcategory/SubCategoryList";
import CategoryForm from "./CategoryForm";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import FineList from "./Subcategory/Fine/FineList";
import FineReportList from "./Subcategory/Fine/FineReportList";

const Menu = [
  { name: "Subcategory", icon: Category, icon2: null },
  { name: "Fine", icon: CreditCardOff, icon2: null },
  { name: "Fine Report", icon: Print, icon2: null },
];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function CategoryView({
  orgId,
  session,
  categoryId,
}: CategoryViewProps) {
  const CategoryDetails = useSelector(
    (state: any) => state.categoryStoreView.data
  );
  const status = useSelector((state: any) => state.categoryStoreView.status);
  const dispatch = useDispatch<any>();
  const [tabs, setTabs] = useState(0);
  const [modalState, setModalState] = useState<any>({
    isOpen: false,
    title: "",
    id: "",
  });
  const [modalSyllabusViewState, setModalSyllabusViewState] = useState<any>({
    isOpen: false,
    title: "",
    url: "",
  });

  const CustomTabLabel = ({ icon2, label }: any) => {
    return (
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {icon2 && <Box sx={{ mr: 1 }}>{icon2}</Box>}
        {label}
      </Box>
    );
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabs(newValue);
  };

  const openCategory = (id: string) => {
    getCategoryDetails();
    setModalState({
      title: "Category Details",
      isOpen: true,
      id: id,
    });
  };

  const handleClose = () => {
    setModalState({
      isOpen: false,
      title: "",
      id: "",
    });
  };

  const openSyllabusView = (url: string, t: string) => {
    setModalSyllabusViewState({
      title: t,
      isOpen: true,
      url: url,
    });
  };

  const handleSyllabusCloseView = () => {
    setModalSyllabusViewState({
      isOpen: false,
      title: "",
      url: "",
    });
  };

  const getCategoryDetails = () => {
    dispatch(fetchCategoryView({ session, id: categoryId }));
  };

  useEffect(() => {
    if (categoryId) {
      getCategoryDetails();
    }
  }, [categoryId]);

  return (
    <div className="tw-view-container rounded-[8px] min-h-[95vh]">
      <RemoteBackButton title="Category Details" handleEdit={openCategory} />
      {status !== "loading" ? (
        <>
          <Grid container spacing={1} className="rounded-[10px] ">
            <Grid sm={12} md={12} item className="!mb-2">
              <Divider />
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <Category className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title"> Name</p>
                <p className="tw-view-text">{CategoryDetails?.name ?? "--"}</p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <Receipt className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title"> Receipt Number Prefix</p>

                <p className="tw-view-text">
                  {CategoryDetails?.receiptNumberPrefix ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={4} md={3} item className="tw-grid">
              <GroupWork className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Group</p>

                <p className="tw-view-text">
                  {CategoryDetails?.group ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid xs={12} sm={12} md={12} item className="tw-grid">
              <ContentPaste className="tw-view-icon" />
              <div>
                <p className="tw-view-text-title">Description</p>
                <p className="tw-view-text">
                  {capitalizeFirstLetter(CategoryDetails?.description) ?? "--"}
                </p>
              </div>
            </Grid>
            <Grid sm={12} md={12} item>
              <Box sx={{ width: "100%", backgroundColor: "#fff" }}>
                <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                  <Tabs
                    value={tabs}
                    onChange={handleChange}
                    TabIndicatorProps={{
                      sx: {
                        backgroundColor: "#0d9c82",
                      },
                    }}
                    variant="scrollable"
                    scrollButtons
                    aria-label="visible arrows tabs example"
                  >
                    {Menu?.map((row: any, index: number) => {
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
                <CustomTabs value={tabs} isView={true} index={0}>
                  <SubCategoryList
                    categoryId={categoryId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={1}>
                  <FineList
                    categoryId={categoryId}
                    orgId={orgId}
                    session={session}
                  />
                </CustomTabs>
                <CustomTabs value={tabs} isView={true} index={2}>
                  <FineReportList
                    orgId={orgId}
                    session={session}
                    categoryId={categoryId}
                  />
                </CustomTabs>
              </Box>
            </Grid>
          </Grid>
        </>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={400} />
      )}

      {/* <RemoteModal
        open={modalState.isOpen}
        handleClose={handleClose}
        modalTitle={`${modalState?.id ? "Update" : "Create"} Category`}
        width={"sm"}
        modalBody={
          <CategoryForm
            orgId={orgId}
            categoryId={CategoryDetails?.id}
            handleClose={handleClose}
            handleLoadApi={getCategoryDetails}
            session={session}
          />
        }
      /> */}

      <RemoteModal
        open={modalState.isOpen}
        handleClose={handleClose}
        modalTitle={` Update Category`}
        width={"sm"}
        modalBody={
          <CategoryForm
            orgId={orgId}
            categoryId={CategoryDetails.id}
            handleClose={handleClose}
            handleLoadApi={getCategoryDetails}
            session={session}
          />
        }
      />

      <RemoteModal
        open={modalSyllabusViewState.isOpen}
        handleClose={handleSyllabusCloseView}
        modalTitle={modalSyllabusViewState.title}
        width={"md"}
        modalBody={<FileView link={modalSyllabusViewState.url} />}
      />
    </div>
  );
}
