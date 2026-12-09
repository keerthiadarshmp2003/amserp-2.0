import { useState, useRef } from "react";
import { Grid, Box, Typography, LinearProgress, Button } from "@mui/material";
import axios from "axios";
import { FileUpload } from "@mui/icons-material";
import { UtlExcelUploadProps } from "@/interface/utl";
import "react-toastify/dist/ReactToastify.css";

export default function UtlExcelUpload(props: UtlExcelUploadProps) {
  const hiddenFileInput: any = useRef(null);
  const [progressBar, setProgress] = useState(0);

  const onChange = async (e: any) => {
    const customUrl = props?.isUpdate
      ? "student/import/students/update"
      : "student/import/students";
    const files = e.target.files[0];
    const data = new FormData();

    if (files) {
      const allowedFormats = [
        "text/csv",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
      ];

      const isValidFormat = allowedFormats.includes(files.type);
      if (isValidFormat) {
        data.append("file", files);

        try {
          const response = await axios({
            method: "post",
            url: `${props?.url}${customUrl}?&t=${
              props.title ? props?.title : ""
            }`,
            data,
            headers: {
              Authorization: props?.session?.accessToken || "",
            },
            onUploadProgress: (progressEvent: any) => {
              setProgress(
                Math.round((100 * progressEvent.loaded) / progressEvent.total)
              );
            },
          });

          if (response.data.success) {
            setProgress(0);
            props?.handleClose(response.data.data.i);
            props?.toast.success("File uploaded successfully", {
              position: "bottom-center",
            });
          } else {
            props?.toast.error("Error uploading file");
          }
        } catch (error) {
          console.error("Error uploading file:", error);
          props?.toast.error("Error uploading file. Please try again.", {
            position: "bottom-center",
          });
          setProgress(0);
        }
      } else {
        props?.toast.error("Invalid file format.", {
          position: "bottom-center",
        });
      }
    } else {
      props?.toast.error("No file selected.", {
        position: "bottom-center",
      });
    }
  };

  const handleClick = () => {
    if (hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  return (
    <Grid container spacing={1}>
      <Grid item xs={12} sm={12}>
        <div className="relative">
          <Button
            sx={{ textTransform: "none" }}
            onClick={handleClick}
            className="bg-gradient-to-r from-[#03a083] to-[#03a083] hover:from-[#028f74] hover:to-[#028f74] !text-white p-3 rounded-[5px] shadow-sm "
          >
            <FileUpload className="text-white" /> Upload File
          </Button>
          <input
            type="file"
            onChange={onChange}
            className="hidden"
            ref={hiddenFileInput}
            accept={
              "application/pdf, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            }
            id="file-upload"
          />
        </div>
        <Grid item xs={6}>
          {progressBar > 0 && (
            <Box className="mb-1" display="flex" alignItems="center">
              <Box width="100%" mr={1}>
                <LinearProgress variant="determinate" value={progressBar} />
              </Box>
              <Box minWidth={35}>
                <Typography variant="body2" color="textSecondary">
                  {`${progressBar}%`}
                </Typography>
              </Box>
            </Box>
          )}
        </Grid>
      </Grid>
    </Grid>
  );
}
