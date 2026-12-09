import React, { useEffect, useState, useRef, useImperativeHandle } from "react";
import {
  Grid,
  Box,
  Typography,
  LinearProgress,
  Button,
  Tooltip,
} from "@mui/material";
import axios from "axios";
import { Delete, Upload, Visibility } from "@mui/icons-material";
import { UtlImageUploadProps } from "@/interface/utl";
import "react-toastify/dist/ReactToastify.css";

export default function UtlImageUpload(props: UtlImageUploadProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [prevPropUrl, setPrevPropUrl] = useState(props.imageUrl || "");
  if ((props.imageUrl || "") !== prevPropUrl) {
    setPrevPropUrl(props.imageUrl || "");
    setUploadedImage(null);
  }
  const image = uploadedImage ?? (props.imageUrl || "");
  const hiddenFileInput: any = useRef(null);
  const [progressBar, setProgress] = useState(0);
  const [imageData, setImageData] = useState<any[]>([]);
  const isCertificate = props?.isCertificate;
  const isPdfOnly = props?.isPdfOnly;
  const isAllType = props?.isAllType;
  const isAudioOnly = props?.isAudioOnly;

  const imageUpload = async (imageFile: any) => {
    const data = new FormData();
    let isDocument = false;

    function isImageOrPdf(filename: any) {
      const fileExtension = filename.split(".").pop().toLowerCase();
      return fileExtension === "pdf";
    }

    if (isCertificate || isPdfOnly) {
      isDocument = isImageOrPdf(imageFile?.name);
    }

    if (imageFile) {
      const allowedFormats = isAudioOnly
        ? [
            "audio/mpeg",
            "audio/3gpp",
            "audio/wav",
            "audio/ogg",
            "audio/aac",
            "audio/flac",
            "audio/mp4",
            "audio/x-aiff",
            "audio/amr",
            "audio/x-ms-wma",
            "video/3gpp",
            "video/mp4",
          ]
        : isPdfOnly && isDocument
        ? ["application/pdf"]
        : isDocument || isAllType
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
            }&makePublic=true&title=${props.title ? props?.title : ""}`,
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

          if (response) {
            setUploadedImage(response.data.data.url);
            setProgress(0);
            props.handleApi();
          }
        } catch (error) {
          console.error("Error uploading image:", error);
          setProgress(0);
        }
      } else {
        if (isPdfOnly) {
          props?.toast.error("Invalid format. Please upload a PDF.", {
            position: "bottom-center",
          });
        } else {
          props?.toast.error("Invalid file format.", {
            position: "bottom-center",
          });
        }
      }
    } else {
      props?.toast.error("No file selected.", {
        position: "bottom-center",
      });
    }
  };

  useEffect(() => {
    if (props?.referenceId && props.isCreate) {
      imageData.forEach((imageFile) => {
        imageUpload(imageFile);
      });
    }
  }, [props?.referenceId]);

  const onChange = async (e: any) => {
    const files = Array.from(e.target.files);
    props?.fileCount && props?.fileCount(files ? files?.length : 0);
    if (props?.referenceId && !props.isCreate) {
      files.forEach((file) => imageUpload(file));
    } else {
      setImageData(files);
    }
  };

  const deleteImage = async () => {
    const index = image.indexOf("/", "https://".length);
    const fileName = image.substring(index + 1);
    try {
      const response = await axios.delete(`${props?.url}file/url`, {
        params: { fileName },
        headers: {
          "Content-Type": "application/json",
          Authorization: props?.session?.accessToken || "",
        },
      });
      if (response) {
        props?.toast.info("Delete Successfully !");
        props?.handleApi();
      }
    } catch (error) {
      props?.toast.error("Something went wrong !");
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
        {image?.length > 0 && (
          <div className="relative">
            <img
              className="object-cover rounded-[10px] border-[.5px] border-[#0e2e4ceb]"
              style={{
                width: props?.width,
                height: props?.width,
              }}
              alt="img"
              src={image}
            />

            <div
              style={{ left: props?.left ? props?.left : "50px" }}
              className="absolute top-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity duration-300"
            >
              <div
                style={{
                  width: props?.width,
                  height: props?.width,
                }}
                className="flex justify-center items-center hover:bg-[#099e839d] text-white font-bold rounded-[10px]"
              >
                <div
                  onClick={props?.onClick}
                  className="cursor-pointer hover:text-[#ffffff]"
                >
                  <Visibility className="w-[30px] h-[30px]" />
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
        <div className="relative">
          {props?.isCreate && (
            <Tooltip
              arrow
              title={
                imageData.map((file) => file.name).join(", ") ||
                "No files selected"
              }
            >
              <p
                style={{ right: props?.rightPosition ?? "60px" }}
                className={` cursor-pointer absolute z-10 rounded-full text-white bg-[#44b5a1] m-0 w-[20px] h-[20px] flex justify-center items-center p-[10px] text-center -top-[5px] `}
              >
                {imageData && imageData?.length}
              </p>
            </Tooltip>
          )}
          <Button
            sx={{ textTransform: "none", width: props?.width }}
            onClick={handleClick}
            className={`!text-[12px] !bg-black !mt-1 hover:!bg-blue-700 !text-white !py-[4px] !px-[10px] !rounded-lg`}
          >
            Upload <Upload className="ml-1 !w-[20px] !h-[20px]" />
          </Button>
          <input
            type="file"
            onChange={onChange}
            className="hidden"
            multiple={props?.isMultiple ? true : false}
            ref={hiddenFileInput}
            accept={isPdfOnly ? "application/pdf" : ""}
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
