import "tailwindcss/tailwind.css";
import {
  AppRegistration,
  ConnectWithoutContact,
  CopyAll,
  CorporateFare,
  EventSeat,
  Facebook,
  Flag,
  Flare,
  Home,
  Instagram,
  Language,
  LocationCity,
  Login,
  Notes,
  Person,
  PhoneEnabled,
  PinDrop,
  Signpost,
  WifiProtectedSetup,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import RemoteLoading from "../../components/RemoteService/RemoteLoading";
import LanguageIcon from "@mui/icons-material/Language";
import InstagramIcon from "@mui/icons-material/Instagram";
import FacebookIcon from "@mui/icons-material/Facebook";
import { Button, Grid, Paper, Tooltip } from "@mui/material";
import RemoteImageUpload from "../../components/RemoteService/RemoteImageUpload";
import { SchoolViewProps } from "@/interface/school/school";
import "react-toastify/dist/ReactToastify.css";
import RemoteThumbanailShimmer from "../../components/RemoteService/RemoteThumbanailShimmer";
import { toast } from "react-toastify";
import { MenuList } from "./MenuList";

function SchoolView({
  handleLoadView,
  handleLoadlist,
  session,
}: SchoolViewProps) {
  const schoolDetails = useSelector((state: any) => state.schoolStoreView.data);
  const status = useSelector((state: any) => state.schoolStoreView.status);

  const handleApi = () => {
    handleLoadView(schoolDetails?.id);
    handleLoadlist();
  };

  const openInNewTab = (url: string) => {
    if (typeof url !== "undefined") {
      window.open(url, "_blank", "noreferrer");
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success("Link copied successfully!");
      })
      .catch((err) => {
        toast.success("Something went wrong!");
      });
  };

  return (
    <div className="tw-view-container">
      {status !== "loading" ? (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={12}>
            <div>
              <div className="p-10 pt-3 pl-0">
                <Grid xs={12} sm={12} md={12} item className="tw-grid flex  ">
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <Person className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Name</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.createdBy ?? "Aromal Nambiar"}
                      </p>
                    </div>
                  </Grid>
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <PhoneEnabled className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Phone</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.phone ?? "+91-8921030863"}
                      </p>
                    </div>
                  </Grid>
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <EventSeat className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Desigination</p>

                      <p className="tw-view-text ">
                        {schoolDetails?.desigination ?? "Aromal Nambiar"}
                      </p>
                    </div>
                  </Grid>
                </Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  item
                  className="tw-grid flex  pt-4"
                >
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <Flag className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Country</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.country ?? "India"}
                      </p>
                    </div>
                  </Grid>
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <CorporateFare className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">State</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.state ?? "Kerala"}
                      </p>
                    </div>
                  </Grid>
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <LocationCity className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">City</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.city ?? "Trivandrum"}
                      </p>
                    </div>
                  </Grid>
                </Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  item
                  className="tw-grid flex  pt-4"
                >
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <PinDrop className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Pin</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.pin ?? "670613"}
                      </p>
                    </div>
                  </Grid>
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <Home className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Address</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.address1 ?? "Narayani nivas"}
                      </p>
                    </div>
                  </Grid>
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <Signpost className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Street</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.street ?? "Kazhakuttam"}
                      </p>
                    </div>
                  </Grid>
                </Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  item
                  className="tw-grid flex  pt-4"
                >
                  <Grid xs={12} sm={4} md={4} className="flex tw-grid">
                    <ConnectWithoutContact className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Social Media</p>
                      <div className="tw-grid flex justify-center">
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 1,
                            maxWidth: 100,
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <FacebookIcon
                            className="tw-view-icon"
                            onClick={() => openInNewTab(schoolDetails.facebook)}
                          />
                          <InstagramIcon
                            className="tw-view-icon"
                            onClick={() =>
                              openInNewTab(schoolDetails.instagram)
                            }
                          />
                          <LanguageIcon
                            className="tw-view-icon"
                            onClick={() => openInNewTab(schoolDetails.website)}
                          />
                        </Paper>
                      </div>
                    </div>
                  </Grid>
                </Grid>
                <Grid
                  xs={12}
                  sm={12}
                  md={12}
                  item
                  className="tw-grid flex  pt-4"
                >
                  <Grid xs={12} sm={12} md={12} className="flex tw-grid">
                    <Notes className="tw-view-icon !w-[25px] !h-[25px]" />
                    <div>
                      <p className="tw-view-text-title">Description</p>
                      <p className="tw-view-text ">
                        {schoolDetails?.description ??
                          "Welcome to Chinamaya Mandiram School, where we believe in nurturing the mind, body, and spirit of every student. Established with the vision of promoting holistic development, our school offers a rich educational experience that combines academic excellence with moral values and cultural awareness."}
                      </p>
                    </div>
                  </Grid>
                </Grid>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={12} className="">
                    <p className="flex items-center !pt-5 -ml-2">
                      <p className="tw-view-text font-bold mr-2  ">
                        <Login className="tw-view-icon !w-[25px] !h-[25px] mr-2" />
                        Switch to Association :
                      </p>
                      <Button
                        variant="outlined"
                        className="!text-[#fff] !border-[#039c7f] !bg-[#039c7f]"
                      >
                        <WifiProtectedSetup />
                      </Button>
                    </p>
                  </Grid>
                </Grid>
              </div>
            </div>
          </Grid>
        </Grid>
      ) : (
        <RemoteThumbanailShimmer className="!mb-0" height={360} />
      )}
    </div>
  );
}

export default SchoolView;
