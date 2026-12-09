import { ClassFormProps } from "@/interface/class/class";
import { Grid, TextField } from "@mui/material";
import { useState } from "react";
import RemoteImageUpload from "../RemoteService/RemoteImageUpload";
import { toast } from "react-toastify";

export default function SyllabusForm({
  classId,
  session,
  handleClose,
  handleLoadApi,
}: ClassFormProps) {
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
            <p className="tw-view-text-title">Upload Syllabus</p>
            <RemoteImageUpload
              toast={toast}
              session={session}
              url={process.env.APIURL}
              imageUrl={""}
              width={"100px"}
              height={"100px"}
              handleApi={() => {
                handleLoadApi();
                handleClose();
              }}
              type={"SYLLABUS_DOC"}
              thumbnail={false}
              rightPosition={"130px"}
              referenceId={classId}
              isMultiple={true}
              isPdfOnly={true}
              title={title}
            />
          </Grid>
        )}
      </Grid>
    </div>
  );
}
