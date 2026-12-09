import "tailwindcss/tailwind.css";
import { useSelector } from "react-redux";
import { Box, Grid, Tab, Tabs } from "@mui/material";
import { CategoryViewProps } from "@/interface/category/category";
import RemoteThumbanailShimmer from "../../../RemoteService/RemoteThumbanailShimmer";
import {
  Adjust,
  BorderOuter,
  CalendarMonth,
  CreditCardOff,
  Info,
  Money,
  PieChart,
  Print,
} from "@mui/icons-material";
import moment from "moment";
import RemoteBackButton from "@/components/RemoteService/RemoteBackButton";
import { CustomTabs } from "@/components/Utilities/CustomTabs";
import { useEffect, useState } from "react";
import { fetchSubCategoryView } from "@/redux/slice/subcategory/subcategoryViewSlice";
import { useDispatch } from "react-redux";

const Menu = [{ name: "Fee Type", icon: Info, icon2: null }];

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function SubCategoryView({
  orgId,
  session,
  categoryId,
  subcategoryId,
}: CategoryViewProps) {
  const dispatch = useDispatch<any>();
  const subcategory = useSelector(
    (state: any) => state.subcategoryStoreView.data
  );
  const status = useSelector((state: any) => state.subcategoryStoreView.status);
  const [tabs, setTabs] = useState(0);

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

  const getSubCategoryDetails = (id: string) => {
    dispatch(fetchSubCategoryView({ session, id }));
  };

  useEffect(() => {
    if (subcategoryId) {
      getSubCategoryDetails(subcategoryId);
    }
  }, [subcategoryId]);

  return (
    <div className="tw-view-container rounded-[8px] min-h-[95vh]">
      <RemoteBackButton title="Subcategory Details" />
      {status !== "loading" ? (
        <Grid
          container
          spacing={1}
          className="rounded-[10px] !px-10 !flex !justify-center !items-center !flex-wrap !w-full"
        >
          <Grid xs={12} sm={4} md={4} item className="tw-grid ">
            <PieChart className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Name</p>
              <p className="tw-view-text">{subcategory?.name ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <Money className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Amount</p>
              <p className="tw-view-text">{subcategory?.amount ?? "--"}</p>
            </div>
          </Grid>
          <Grid xs={12} sm={4} md={4} item className="tw-grid">
            <BorderOuter className="tw-view-icon" />
            <div>
              <p className="tw-view-text-title">Fee Type</p>
              <p className="tw-view-text">{subcategory?.feeType ?? "--"}</p>
            </div>
          </Grid>

          <Grid xs={12} sm={12} md={12} item className="tw-grid">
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
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  item
                  className="!flex !justify-center !items-center !flex-wrap !w-full bg-[#f6f6f6] !rounded-[10px] !py-10 !m-10 !mx-0 !mt-4"
                >
                  {subcategory?.dates &&
                    subcategory?.dates.map((row: any, index: number) => (
                      <>
                        <Grid
                          xs={12}
                          sm={12}
                          md={12}
                          item
                          key={index}
                          className="!flex !justify-center !items-center !flex-wrap !w-full tw-grid"
                        >
                          <Grid xs={12} sm={1} md={1} item className="tw-grid">
                            <Adjust className="tw-view-icon" />
                          </Grid>
                          <Grid xs={12} sm={3} md={3} item className="tw-grid">
                            <CalendarMonth className="tw-view-icon" />
                            <div>
                              <p className="tw-view-text-title">Start Date</p>
                              <p className="tw-view-text">
                                {moment(row?.sd).format("DD-MM-YYYY") ?? "--"}
                              </p>
                            </div>
                          </Grid>
                          <Grid xs={12} sm={3} md={3} item className="tw-grid">
                            <CalendarMonth className="tw-view-icon" />
                            <div>
                              <p className="tw-view-text-title">Due Date</p>
                              <p className="tw-view-text">
                                {moment(row?.dd).format("DD-MM-YYYY") ?? "--"}
                              </p>
                            </div>
                          </Grid>
                          <Grid xs={12} sm={3} md={3} item className="tw-grid">
                            <CalendarMonth className="tw-view-icon" />
                            <div>
                              <p className="tw-view-text-title">End Date</p>
                              <p className="tw-view-text">
                                {moment(row?.ed).format("DD-MM-YYYY") ?? "--"}
                              </p>
                            </div>
                          </Grid>
                        </Grid>
                      </>
                    ))}
                </Grid>
              </CustomTabs>
            </Box>
          </Grid>
        </Grid>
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

      {/* <RemoteModal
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
      /> */}
    </div>
  );
}
