import React from "react";
import { Button, Grid, InputAdornment, TextField } from "@mui/material";
import {
  useForm,
  Controller,
  SubmitHandler,
  FieldValues,
} from "react-hook-form";
import "tailwindcss/tailwind.css";

interface FormFieldConfig {
  name: keyof FieldValues;
  label: string;
  type?: string | "text";
  disabled?: boolean | false;
  multiline?: boolean | false;
  maxRows?: number | 1;
  icon?: any;
  validationRules?: Record<string, unknown>;
  grid?: any;
  className?: string;
}

interface DynamicFormProps {
  formFieldsConfig: FormFieldConfig[];
  onSubmit: SubmitHandler<Record<string, unknown>>;
  initialValues?: Record<string, unknown>;
  isEdit?: boolean;
  className?: string;
}

const DynamicForm: React.FC<DynamicFormProps> = ({
  formFieldsConfig,
  onSubmit,
  initialValues = {},
  isEdit = false,
  className,
}) => {
  const defaultValues = formFieldsConfig.reduce((acc, field) => {
    acc[field.name as string] = initialValues[field.name as string] || "";
    return acc;
  }, {} as Record<string, unknown>);

  const { control, handleSubmit } = useForm({
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={3} className={`${className ?? ""}`}>
        {formFieldsConfig.map((field, index) => (
          <Grid
            sm={field?.grid ? field?.grid[0]?.sm : 12}
            md={field?.grid ? field?.grid[0]?.md : 12}
            item
            key={index}
          >
            <Controller
              name={field.name}
              control={control}
              rules={field.validationRules}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <TextField
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "transparent",
                      },
                      "&.Mui-focused": {
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#373737",
                          borderWidth: "1px",
                          borderRadius: "12px",
                        },
                      },
                      "&:hover:not(.Mui-focused)": {
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: "transparent",
                        },
                      },
                    },
                    "& .MuiInputLabel-outlined": {
                      color: "#A1A1A1",
                      fontWeight: "medium",
                      "&.Mui-focused": {
                        color: "#373737",
                        fontWeight: "bold",
                        paddingBottom: "10px",
                      },
                    },
                  }}
                  name={field.name}
                  variant="outlined"
                  disabled={field?.disabled ?? false}
                  type={field?.type ?? "text"}
                  autoComplete={
                    field?.type === "password" ? "current-password" : ""
                  }
                  label={field.label}
                  value={value}
                  onChange={onChange}
                  multiline={field.multiline ?? false}
                  maxRows={field.maxRows ?? 1}
                  error={!!error}
                  fullWidth
                  className={`${
                    field?.className ?? ""
                  } bg-white rounded-[10px] `}
                  helperText={error ? "Field is required" : null}
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        {field.icon && <div>{field.icon}</div>}
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </Grid>
        ))}
      </Grid>
      <Button type="submit" variant="outlined" color="primary">
        {isEdit ? "Edit" : "Submit"}
      </Button>
    </form>
  );
};

export default DynamicForm;
