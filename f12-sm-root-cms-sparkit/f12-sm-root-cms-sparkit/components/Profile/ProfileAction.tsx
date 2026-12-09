import React, { useState } from "react";
import { styled } from "@mui/system";
import Switch, { SwitchProps } from "@mui/material/Switch";
import { Close, DataArray, Edit, Key, Save } from "@mui/icons-material";
import Stack from "@mui/material/Stack";
import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import DeleteSetting from "@/network/api/authenticated/settings/DeleteSetting";
import { toast } from "react-toastify";
import { DeleteModal } from "@/interface/modal";
import RemoteModal from "../RemoteService/RemoteModal";

const IOSSwitch = styled((props: SwitchProps) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(() => ({
  width: 42,
  height: 26,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: 2,
    transitionDuration: "300ms",
    "&.Mui-checked": {
      transform: "translateX(16px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        backgroundColor: "#65C466",
        opacity: 1,
        border: 0,
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.5,
      },
    },
    "&.Mui-focusVisible .MuiSwitch-thumb": {
      color: "#33cf4d",
      border: "6px solid #fff",
    },
    "&.Mui-disabled .MuiSwitch-thumb": {
      color: "#f5f5f5",
    },
    "&.Mui-disabled + .MuiSwitch-track": {
      opacity: 0.7,
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 22,
    height: 22,
  },
  "& .MuiSwitch-track": {
    borderRadius: 26 / 2,
    backgroundColor: "#E9E9EA",
    opacity: 1,
    transition: "background-color 500ms",
  },
}));

export default function ProfileAction({
  row,
  index,
  handleFormApi,
  orgId,
  session,
  handleApi,
}: {
  row: any;
  index: number;
  handleFormApi: any;
  orgId: string;
  session: string;
  handleApi: () => void;
}) {
  const [isBoolean, setIsBoolean] = useState(
    row?.value === "true" ? true : false
  );
  const [isEdit, setIsEdit] = useState(false);
  const [prefix, setPrefix] = useState<any>(row?.key ?? "");
  const [value, setValue] = useState<any>(row?.value ?? "");
  const [deleteModalState, setDeleteModalState] = useState<DeleteModal>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  const deleteSetting = () => {
    setDeleteModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to delete this prefix and value?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => deleteSettingProcess(),
    });
  };

  const deleteSettingProcess = async () => {
    try {
      const posts = new DeleteSetting(orgId, row?.id);
      let postsItems = await posts.fetch(session);
      if (postsItems.success) {
        handleApi();
        toast.success("Successfully deleted !");
      } else {
        toast.error("Unable to delete the prefix and value");
      }
      setDeleteModalState({ ...deleteModalState, isOpenDelete: false });
    } catch (error) {
      toast.error("Unable to delete the prefix and value");
    }
  };

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIsBoolean(event.target.checked);
    handleFormApi(
      row?.id,
      row?.key,
      event.target.checked === false ? "false" : "true"
    );
  };

  return (
    <>
      {!isEdit ? (
        <li className="mb-4" key={index}>
          <div className="flex justify-between w-full items-center">
            <p className=" text-[16px] font-medium text-gray-900 dark:text-gray-300">
              {row?.key}
            </p>
            <div className=" mr-3 flex items-center">
              {row?.value === "true" || row?.value === "false" ? (
                <IOSSwitch
                  sx={{ m: 1 }}
                  checked={isBoolean}
                  onChange={handleToggle}
                />
              ) : (
                <p className="pr-2">{row?.value}</p>
              )}
              <div className="flex items-center h-full">
                <button
                  onClick={() => setIsEdit(true)}
                  className={`text-white bg-[#0f9c82]
            } p-2 py-1 rounded-md flex items-center mr-1 `}
                >
                  <Edit />
                </button>
              </div>
            </div>
          </div>
        </li>
      ) : (
        <li className="mb-4">
          <div className="flex w-full items-center justify-between pr-3">
            <Stack direction="row" spacing={2}>
              <FormControl>
                <TextField
                  size="small"
                  type="text"
                  placeholder="prefix"
                  style={{ width: "158px" }}
                  value={prefix}
                  onChange={(e: any) => setPrefix(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Key fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </FormControl>
              <FormControl>
                <TextField
                  size="small"
                  type="text"
                  placeholder="value"
                  style={{ width: "158px" }}
                  value={value}
                  onChange={(e: any) => setValue(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <DataArray fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </FormControl>
            </Stack>
            <div className="flex items-center h-full">
              <button
                onClick={() => {
                  if (prefix && value) {
                    handleFormApi(row?.id, prefix, value);
                    setIsEdit(false);
                  }
                }}
                className={`text-white ${
                  prefix && value ? "bg-[#0f9c82]" : "bg-gray-400"
                } p-2 py-1 rounded-md flex items-center mr-1 `}
              >
                <Save />
              </button>
              <button
                onClick={() => setIsEdit(false)}
                className={`text-white bg-red-700 p-2 py-1 rounded-md flex items-center `}
              >
                <Close />
              </button>
            </div>
          </div>
        </li>
      )}

      <RemoteModal
        open={deleteModalState.isOpenDelete}
        modalTitle={deleteModalState.titleDelete}
        modalBody={deleteModalState.body}
        width={"xs"}
        okText={deleteModalState.btnTxt}
        closeText={deleteModalState.cancelTxt}
        handleClose={() =>
          setDeleteModalState({ ...deleteModalState, isOpenDelete: false })
        }
        handleOK={() => deleteModalState.handleSubmit()}
      />
    </>
  );
}
