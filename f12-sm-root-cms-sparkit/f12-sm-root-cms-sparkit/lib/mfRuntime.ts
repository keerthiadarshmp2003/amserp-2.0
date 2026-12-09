import { createInstance } from "@module-federation/enhanced/runtime";
import * as React from "react";
import * as ReactJsxRuntime from "react/jsx-runtime";
import * as ReactDOM from "react-dom";
import * as NextRouter from "next/router";
import * as NextLink from "next/link";
import * as NextHead from "next/head";
import * as NextNavigation from "next/navigation";
import * as NextAuth from "next-auth";
import * as NextAuthReact from "next-auth/react";
import * as MuiMaterial from "@mui/material";
import * as EmotionReact from "@emotion/react";
import * as EmotionStyled from "@emotion/styled";
import * as ReactToastify from "react-toastify";
import axios from "axios";

const GLOBAL_KEY = "__F12_MF_INSTANCE__";

function ensureTrailingSlash(url: string | undefined, fallback: string): string {
  const val = url || fallback;
  return val.endsWith("/") ? val : `${val}/`;
}

export function getMfInstance() {
  const g = globalThis as any;
  if (g[GLOBAL_KEY]) {
    return g[GLOBAL_KEY];
  }

  const userBase = ensureTrailingSlash(process.env.USER, "http://localhost:3002/");
  const utlBase = ensureTrailingSlash(process.env.UTL, "http://localhost:3003/");

  const instance = createInstance({
    name: "host",
    remotes: [
      {
        name: "user",
        entry: `${userBase}mf/remoteEntry.js`,
      },
      {
        name: "utl",
        entry: `${utlBase}mf/remoteEntry.js`,
      },
    ],
    shared: {
      react: {
        version: "19.3.1",
        scope: "default",
        lib: () => React,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "react/jsx-runtime": {
        version: "19.3.1",
        scope: "default",
        lib: () => ReactJsxRuntime,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "react-dom": {
        version: "19.3.1",
        scope: "default",
        lib: () => ReactDOM,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "next/router": {
        version: "16.5.1",
        scope: "default",
        lib: () => NextRouter,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "next/link": {
        version: "16.5.1",
        scope: "default",
        lib: () => NextLink,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "next/head": {
        version: "16.5.1",
        scope: "default",
        lib: () => NextHead,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "next/navigation": {
        version: "16.5.1",
        scope: "default",
        lib: () => NextNavigation,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "next-auth": {
        version: "4.24.15",
        scope: "default",
        lib: () => NextAuth,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "next-auth/react": {
        version: "4.24.15",
        scope: "default",
        lib: () => NextAuthReact,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "@mui/material": {
        version: "6.5.0",
        scope: "default",
        lib: () => MuiMaterial,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "@emotion/react": {
        version: "11.14.0",
        scope: "default",
        lib: () => EmotionReact,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "@emotion/styled": {
        version: "11.14.1",
        scope: "default",
        lib: () => EmotionStyled,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      "react-toastify": {
        version: "10.0.5",
        scope: "default",
        lib: () => ReactToastify,
        shareConfig: { singleton: true, requiredVersion: false },
      },
      axios: {
        version: "1.21.0",
        scope: "default",
        lib: () => axios,
        shareConfig: { singleton: true, requiredVersion: false },
      },
    },
  });

  g[GLOBAL_KEY] = instance;
  return instance;
}

export async function loadRemoteComponent<T = any>(remoteId: string): Promise<T> {
  const mf = getMfInstance();
  const mod = (await mf.loadRemote(remoteId)) as T;
  if (!mod) {
    throw new Error(`Failed to load remote module "${remoteId}"`);
  }
  return mod;
}
