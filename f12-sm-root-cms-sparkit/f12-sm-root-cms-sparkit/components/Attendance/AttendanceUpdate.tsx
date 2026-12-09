import { Checkbox, Grid, TextField, Typography } from "@mui/material";
import React, { useState } from "react";
import RemoteButton from "../RemoteService/RemoteButton";
import { Close, Edit } from "@mui/icons-material";
import EditAttendance from "@/network/api/authenticated/Attendance/EditAttendance";
import { toast } from "react-toastify";

export default function AttendanceUpdate({
  handleClose,
  id,
  handleApi,
  session,
  present,
  late,
  rMark
}: any) {

  const [remark, setRemark] = useState(rMark ?? "");
  const [isClick, setIsClick] = useState(false);
  const [isPresent, setIsPresent] = useState(present ?? false);
  const [isLate, setIsLate] = useState(late ?? false);

  const onStatusChange = async () => {
    setIsClick(true);
    try {
      let createRoute = new EditAttendance(id);
      createRoute.input(remark, isLate, isPresent);
      let res = await createRoute.fetch(session);
      if (res.success) {
        toast.success("Updated successfully");
        handleApi();
        handleClose();
      }
      setIsClick(false);
    } catch (error) {
      toast.error("Something went wrong!");
      setIsClick(false);
    }
  };

  return (
    <div className="p-[30px]">
      <Grid container spacing={2}>
        <Grid xs={12} sm={12} md={12} item>
          <Typography>
            Are you sure you want to update the attendance for this student?
            Please provide any remarks in the field below.
          </Typography>
        </Grid>
        <Grid xs={12} sm={6} md={6} item className="flex items-center">
          <Checkbox
            name="status"
            color="success"
            className="common-input"
            checked={isPresent}
            size="small"
            onClick={() => {
              setIsPresent(!isPresent);
              if (isPresent) {
                setIsLate(false);
              }
            }}
            sx={{
              color: "#039c7f",
              "&.Mui-checked": {
                color: "#039c7f",
              },
            }}
          />
          <p>{"Present"}</p>
        </Grid>
        {isPresent && (
          <Grid xs={12} sm={6} md={6} item className="flex items-center">
            <Checkbox
              name="status"
              color="success"
              className="common-input"
              checked={isLate}
              size="small"
              onClick={() => setIsLate(!isLate)}
              sx={{
                color: "#039c7f",
                "&.Mui-checked": {
                  color: "#039c7f",
                },
              }}
            />
            <p>{"Late"}</p>
          </Grid>
        )}
        <Grid xs={12} sm={12} md={12} item>
          <TextField
            multiline
            rows={3}
            name="remark"
            variant="outlined"
            label="Remark"
            value={remark}
            onChange={(e: any) => setRemark(e.target.value)}
            fullWidth
            className="common-input"
            size="small"
          />
        </Grid>
      </Grid>
      <Grid container spacing={3} className="!mt-6">
        <Grid container justifyContent="flex-end">
          <RemoteButton
            title="Cancel"
            onClick={handleClose}
            className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
            icon={<Close />}
            isForm={true}
          />
          <RemoteButton
            onClick={onStatusChange}
            disabled={isClick}
            isForm={true}
            title="Update"
            icon={<Edit />}
          />
        </Grid>
      </Grid>
    </div>
  );
}
