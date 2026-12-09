import React, { useEffect, useLayoutEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { Alert, Button, Grid, InputAdornment, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { getCsrfToken } from "next-auth/react";
import { GetServerSideProps } from "next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import ShimmerImage from "./Utilities/ShimmerImage";
import formatPhoneNumber from "./Utilities/FormatPhoneNumber";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

type Maybe<T> = T | null | undefined;

type LoginForm = {
  phoneNumber: string;
  password: string;
  csrfToken?: Maybe<string>;
};

interface LoginProps {
  csrfToken?: Maybe<string>;
  shortCode?: string;
  isAssociationLogin?: string;
  signIn?: Function;
  session?: any;
  router?: any;
}

const schema = yup.object().shape({
  phoneNumber: yup.string().required(),
  password: yup.string().required(),
  csrfToken: yup.string().notRequired(),
});

export default function Login({
  csrfToken,
  shortCode,
  isAssociationLogin,
  signIn,
  session,
  router,
}: any) {
  const [showPassword, setShowPassword] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: yupResolver(schema),
    defaultValues: {
      phoneNumber: "",
      password: "",
    },
  });

  useLayoutEffect(() => {
    if (session?.accessToken) {
      router.replace("/");
    }
  }, [session]);

  useEffect(() => {
    const img = new Image();
    img.src = `${process.env.BASE_URL ?? ""}/images/LoginImage.jpeg`;
    img.onload = () => {
      setImageLoaded(true);
    };
  }, []);

  const onSubmit = handleSubmit(async (data) => {
    try {
      setIsLoading(true);
      localStorage.setItem("shortCode", shortCode);

      const { ok, error } = await signIn("credentials", {
        pn: data.phoneNumber,
        p: data.password,
        sc: shortCode,
        ial: isAssociationLogin,
        callbackUrl: "/",
        redirect: false,
      });

      if (error != null) {
        setIsLoading(false);
        setError("User could not be validated");
      } else {
        router.replace("/");
      }
    } catch (error) {
      setIsLoading(false);
      setError("An unexpected error occurred");
      console.error("Sign-in error:", error);
    }
  });

  if (!imageLoaded) {
    return (
      <div className="flex space-x-2 justify-center items-center rounded-[10px] h-screen dark:invert">
        <ShimmerImage
          src={`${process.env.BASE_URL ?? ""}/images/logo.png`}
          alt="logo"
        />
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center h-[100vh]">
      <div className="flex shadow-2xl border-[3px] border-white rounded-[25px] w-[90%] sm:w-[70%] py-10 sm:py-0 sm:h-[90%] bg-gradient-to-b  from-transparent to-white overflow-hidden">
        <img
          src={`${process.env.BASE_URL ?? ""}/images/LoginImage.jpeg`}
          className="w-[50%] object-cover rounded-[25px] h-[100%] hidden sm:!block"
          alt="img"
        />
        <div className="flex items-center justify-center flex-col sm:w-[50%] h-full">
          <span className="text-[22px] text-[#039c80bd] robot-condensed">
            Welcome Back
          </span>
          <span className="text-[#6E6E6E] text-[16px] robot-condensed">
            Please login to your account
          </span>
          <div>
            <form
              className=" sm:p-[20px] pt-[40px] sm:px-[18%] px-5 pb-0"
              onSubmit={onSubmit}
            >
              <Grid container spacing={2}>
                <Grid xs={12} sm={12} md={12} item>
                  <Controller
                    name="phoneNumber"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <>
                        <PhoneInput
                          country={"in"}
                          value={field.value}
                          onChange={(value) =>
                            field.onChange(formatPhoneNumber(value))
                          }
                          containerStyle={{ width: "100%" }}
                          dropdownStyle={{
                            width: "auto",
                            padding: "10px",
                          }}
                          inputStyle={{
                            paddingLeft: "45px",
                          }}
                          inputProps={{
                            name: "mobileNumber",
                            required: true,
                            className: "phone-input-field",
                          }}
                          containerClass="phone-input-container"
                          specialLabel=""
                        />
                        {error && (
                          <span style={{ color: "red", fontSize: "12px" }}>
                            Phone Number is required
                          </span>
                        )}
                      </>
                    )}
                  />
                </Grid>

                <Grid xs={12} sm={12} md={12} item>
                  <Controller
                    name="password"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            "& .MuiOutlinedInput-notchedOutline": {
                              borderColor: "transparent",
                            },
                            "&.Mui-focused": {
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#A1A1A1",
                                borderWidth: "1px",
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
                            fontFamily: "Roboto Condensed, sans-serif",
                            fontSize: "14px",
                            "&.Mui-focused": {
                              color: "#A1A1A1",
                              fontWeight: "medium",
                            },
                          },
                        }}
                        name="password"
                        variant="outlined"
                        type={showPassword ? "text" : "password"}
                        label="Password"
                        value={field.value}
                        onChange={field.onChange}
                        error={!!error}
                        fullWidth
                        className="common-input"
                        helperText={error ? "Password is required" : null}
                        size="small"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment
                              className="rounded-[10px]"
                              position="end"
                            >
                              {showPassword ? (
                                <VisibilityOff
                                  className="cursor-pointer"
                                  onClick={() => setShowPassword(false)}
                                />
                              ) : (
                                <Visibility
                                  className="cursor-pointer"
                                  onClick={() => setShowPassword(true)}
                                />
                              )}
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
              {error && <Alert severity="error">{error}</Alert>}
              <p className="text-[14px] text-right text-[#6E6E6E] my-6">
                Forgot Password?
              </p>
              <Button className="tw-login-button" type="submit" color="primary">
                {isLoading ? (
                  <>
                    <div role="status">
                      <svg
                        aria-hidden="true"
                        className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-white"
                        viewBox="0 0 100 101"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                          fill="currentColor"
                        />
                        <path
                          d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                          fill="currentFill"
                        />
                      </svg>
                      <span className="sr-only">Loading...</span>
                    </div>
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  return {
    props: {
      csrfToken: await getCsrfToken(context),
    },
  };
};
