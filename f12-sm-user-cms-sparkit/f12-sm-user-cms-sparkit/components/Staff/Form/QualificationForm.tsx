import RemoteButton from "@/components/RemoteService/RemoteButton";
import { Grid, TextField } from "@mui/material";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

export default function QualificationForm({
  id,
  session,
  handleClose,
  handleLoadApi,
}: any) {
  const [isClick, setIsClick] = useState(false);
  const { control, handleSubmit, setValue } = useForm<any>({
    defaultValues: [],
  });

  const onSubmit = handleSubmit((data: any) => {});

  return (
    <div className="p-[30px]">
      <form className="p-[10px]" onSubmit={onSubmit}>
        <Grid container spacing={3}>
          <Grid sm={6} md={6} item>
            <Controller
              name="course"
              control={control}
              rules={{
                required: "Course is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="course"
                  variant="outlined"
                  type="text"
                  label="Course *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? error.message : null}
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid sm={6} md={6} item>
            <Controller
              name="institution"
              control={control}
              rules={{
                required: "Email is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  name="institution"
                  variant="outlined"
                  type="text"
                  label="Institution *"
                  value={field.value}
                  onChange={field.onChange}
                  fullWidth
                  className="common-input"
                  error={!!error}
                  helperText={error ? error.message : null}
                  size="small"
                />
              )}
            />
          </Grid>

          <Grid xs={6} sm={6} md={6} item>
              <Controller
                name="from"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="from"
                    variant="outlined"
                    type="date"
                    label="From *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Date of birth is required" : null}
                    size="small"
                  />
                )}
              />
            </Grid>

            <Grid xs={6} sm={6} md={6} item>
              <Controller
                name="to"
                control={control}
                rules={{ required: true }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    name="to"
                    variant="outlined"
                    type="date"
                    label="To *"
                    value={field.value}
                    onChange={field.onChange}
                    fullWidth
                    InputLabelProps={{
                      shrink: true,
                    }}
                    className="common-input"
                    error={!!error}
                    helperText={error ? "Date of birth is required" : null}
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
              title="Save"
            />
          </Grid>
        </Grid>
      </form>
    </div>
  );
}
