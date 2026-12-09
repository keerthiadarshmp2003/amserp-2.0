import { Grid, TextField } from "@mui/material";
import { useState } from "react";
import { OnBoardingFormProps } from "@/interface/onboarding/onboarding";
import RemoteOnBoardFileUpload from "../RemoteService/RemoteOnBoardFileUpload";
import { toast } from "react-toastify";

export default function OnBoardUpdateFileForm({
  session,
  handleClose,
}: OnBoardingFormProps) {
  const [title, setTitle] = useState("");

  return (
    <div className="p-[30px]">
      <Grid container spacing={3}>
        <Grid xs={12} sm={12} md={12} item>
          <TextField
            name="title"
            variant="outlined"
            type="text"
            label="Title *"
            value={title}
            onChange={(e: any) => setTitle(e.target.value)}
            fullWidth
            className="common-input"
            size="small"
          />
        </Grid>
        {title?.length > 0 && (
          <Grid item xs={12} sm={12} md={12} className="!-mt-[5px]">
            <RemoteOnBoardFileUpload
              session={session}
              toast={toast}
              url={process.env.APIURL}
              handleClose={handleClose}
              title={title}
              isUpdate={true}
            />
          </Grid>
        )}
      </Grid>
    </div>
  );
}
