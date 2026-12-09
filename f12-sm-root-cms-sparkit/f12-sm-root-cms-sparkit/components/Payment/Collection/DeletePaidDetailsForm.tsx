import RemoteButton from "@/components/RemoteService/RemoteButton";
import { Checkbox, FormControlLabel, Grid, TextField } from "@mui/material";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

export default function DeletePaidDetailsForm({
  handleClose,
  handleDelete,
}: {
  handleClose: () => void;
  handleDelete: (data: any) => void;
}) {
  const initialFormValues = {
    remark: "",
  };
  const [isClick, setIsClick] = useState(false);
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: initialFormValues,
  });

  const onSubmit = handleSubmit((data: any) => {
    handleDelete(data);
  });

  return (
    <div className="px-[30px] py-4">
      <form className="px-[10px]" onSubmit={onSubmit}>
        <p className="pb-3">
          Are you sure do you want to delete this paid details?
        </p>
        <Grid container spacing={4}>
          <Grid xs={12} sm={12} md={12} item>
            <Controller
              name="remark"
              control={control}
              rules={{ required: true }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="remark"
                  variant="outlined"
                  type="text"
                  label="Remark"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  rows={3}
                  multiline
                  className="common-input"
                  error={!!error}
                  helperText={error ? "Remark is required" : null}
                  size="small"
                />
              )}
            />
          </Grid>
        </Grid>
        <Grid container spacing={3} className="!mt-6">
          <Grid container justifyContent="flex-end">
            <RemoteButton
              title="Cancel"
              onClick={handleClose}
              className="hover:!bg-[#760c1c] !mr-3 !bg-[#d1344c]"
              isForm={true}
            />
            <RemoteButton
              disabled={isClick}
              submit={true}
              isForm={true}
              title="Delete"
            />
          </Grid>
        </Grid>
      </form>
    </div>
  );
}
