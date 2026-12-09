import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import { IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Toolbar from "@mui/material/Toolbar";
import Grid from "@mui/material/Grid";
import AppBar from "@mui/material/AppBar";
import { ModalProps } from "@/interface/utl";
import UtlButton from "./UtlButton";

const UtlModal = (props: ModalProps) => {
  let closeBtn = null;

  if (props.closeText) {
    closeBtn = (
      <UtlButton
        title={props.closeText}
        onClick={() => props.handleClose!()}
        className="hover:!bg-[#760c1c]  !bg-[#d1344c]"
        isForm={true}
      />
    );
  }

  let okBtn = null;
  if (props.okText) {
    okBtn = (
      <UtlButton
        className=" !mr-2"
        onClick={() =>
          props.handleOK ? props.handleOK() : props.handleClose!()
        }
        title={props.okText}
        isForm={true}
      />
    );
  }

  return (
    <Dialog
      open={props.open}
      onClose={() => {}}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      fullWidth
      maxWidth={props.width ? props.width : "md"}
      PaperProps={{
        style: {
          borderRadius: 8,
          minHeight: 70,
          backgroundColor: props?.isTransperantBackground ? "#fff0" : "#fff",
          boxShadow: props?.isTransperantBackground
            ? "none"
            : "0px 11px 15px -7px rgba(0,0,0,0.2),0px 24px 38px 3px rgba(0,0,0,0.14),0px 9px 46px 8px rgba(0,0,0,0.12)",
        },
      }}
    >
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{
          borderBottom: "1px solid rgba(0, 0, 0, 0.12)",
          backgroundColor: "#039c80bd",
        }}
      >
        <Toolbar className={`!min-h-10`}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={6} sm={11}>
              <h3
                className={`text-left text-[18px] text-[#fff] ${
                  props.subTitle && "pt-[10px]"
                }`}
              >
                {props.modalTitle}
              </h3>
              {props?.subTitle && (
                <p className="text-[10px] text-[#fffffff3] pb-[10px] mt-[0px]">
                  {props?.subTitle}
                </p>
              )}
            </Grid>
            <Grid item xs={6} sm={1}>
              <IconButton
                onClick={props.handleClose}
                style={{ float: "right", color: "#fff" }}
              >
                <CloseIcon />
              </IconButton>
            </Grid>
          </Grid>
        </Toolbar>
      </AppBar>
      <div className={`${props.okText && "p-[35px]"}`}>{props.modalBody}</div>
      {(closeBtn || okBtn) && (
        <DialogActions style={{ marginRight: "20px", marginBottom: "10px" }}>
          {closeBtn}
          {okBtn}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default UtlModal;
