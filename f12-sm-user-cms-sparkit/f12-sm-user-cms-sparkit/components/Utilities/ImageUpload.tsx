import React, { useEffect, useState, useRef } from "react";
import { Grid, Box, Typography, LinearProgress } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { toast } from "react-toastify";
import axios from "axios";
// import { ImageUploadProps } from "@/interface/utl";
import { Delete, Download } from "@mui/icons-material";

export default function ImageUpload(props: any) {
  const propImageUrl = props.imageUrl || "";
  const [uploadedState, setUploadedState] = useState<{
    propUrl: string;
    value: string;
  } | null>(null);
  const image =
    uploadedState !== null && uploadedState.propUrl === propImageUrl
      ? uploadedState.value
      : propImageUrl;
  const hiddenFileInput = useRef<HTMLInputElement | null>(null);
  const [progressBar, setProgress] = useState<number>(0);
  const isCertificate = props?.isCertificate;

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const data = new FormData();
    const imageFile = e.target.files?.[0];

    let isDocument = false;

    function isImageOrPdf(filename: string | undefined | any) {
      const fileExtension = filename.split(".").pop().toLowerCase();
      if (fileExtension === "pdf") {
        return true;
      } else {
        return false;
      }
    }

    if (isCertificate) {
      isDocument = isImageOrPdf(imageFile?.name);
    }

    if (imageFile) {
      const allowedFormats = isDocument
        ? [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/svg+xml",
            "application/pdf",
          ]
        : ["image/jpeg", "image/png", "image/gif", "image/svg+xml"];
      const isValidFormat = allowedFormats.includes(imageFile.type);

      if (isValidFormat) {
        data.append("file", imageFile);

        try {
          const response = await axios({
            method: "post",
            url: `${props?.url}file/upload?imageType=${
              isCertificate && isDocument
                ? "CERTIFICATE_DOCUMENT"
                : isCertificate && !isDocument
                ? "CERTIFICATE_IMAGE"
                : props.type
            }&referenceId=${props.referenceId}&createThumbnail=${
              props.thumbnail
            }&makePublic=true`,
            data,
            headers: {
              "Content-Type": "application/json",
              Authorization: props?.session?.accessToken || "",
            },
            onUploadProgress: (data: any) => {
              setProgress(Math.round((100 * data.loaded) / data.total));
            },
          });

          if (response) {
            setUploadedState({
              propUrl: propImageUrl,
              value: response.data.data.url,
            });
            setProgress(0);
            props.handleApi();
          }
        } catch (error) {
          console.error("Error uploading image:", error);
        }
      } else {
        toast.error(
          "Invalid image format. Please upload a JPEG, PNG, GIF, or SVG image.",
          {
            position: "bottom-center",
          }
        );
      }
    } else {
      if (isCertificate) {
        toast.error("No file selected.", {
          position: "bottom-center",
        });
      } else {
        toast.error("No image selected.", {
          position: "bottom-center",
        });
      }
    }
  };

  const deleteImage = async () => {
    const index = image.indexOf("/", "https://".length);
    const fileName = image.substring(index + 1);
    try {
      const response = await axios.delete(`${process.env.APIURL}/file/url`, {
        params: { fileName },
        headers: {
          "Content-Type": "application/json",
          Authorization: props?.session?.accessToken || "",
        },
      });
      if (response) {
        toast.info("Delete Successfully !");
        props?.handleApi();
      }
    } catch (error) {
      toast.error("Something went wrong !");
    }
  };

  const handleClick = () => {
    if (hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={12}>
        {image?.length > 0 && (
          <div className="relative">
            <img
              className={`object-cover  rounded-[10px] border-[.5px] border-[#0e2e4ceb]`}
              style={{
                width: `${props?.width}`,
                height: `${props?.width}`,
              }}
              alt="img"
              src={image}
            />

            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity duration-300">
              <input
                type="file"
                onChange={onChange}
                className="hidden"
                ref={hiddenFileInput}
              />
              <div
                style={{
                  width: `${props?.width}`,
                  height: `${props?.width}`,
                }}
                className={`flex justify-center items-center hover:bg-[#0e2e4ceb] text-white font-bold rounded-[10px]`}
              >
                <div
                  onClick={handleClick}
                  className="cursor-pointer hover:text-[#1de8ff]"
                >
                  <CloudUploadIcon className="w-[30px] h-[30px]" />
                </div>
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteImage();
                  }}
                  className="cursor-pointer hover:text-[#ff3c3c]"
                >
                  <Delete className="w-[30px] h-[30px]" />
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Hidden file input */}
        <input
          type="file"
          onChange={onChange}
          className="hidden"
          ref={hiddenFileInput}
          id="file-upload" // Added an ID for reference in the label
        />
        {/* Custom styled button */}
        <label
          htmlFor="file-upload"
          className="cursor-pointer text-[12px] bg-black hover:bg-blue-700 text-white py-[5px] px-[10px] rounded-lg"
        >
          Upload <Download className="ml-1 !w-[20px] !h-[20px]" />
        </label>
      </Grid>
      <Grid item xs={6}>
        {/* Progress bar */}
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
  );
}
