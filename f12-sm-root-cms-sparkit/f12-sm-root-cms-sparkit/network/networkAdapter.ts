import axios, {AxiosInstance} from "axios";
import {NextPageContext} from "next";
import Router from "next/router";

interface NetworkAdapterOpts {
    addContentType?: boolean
    customContentType?: string
    accessToken?: string
}

export interface IBDApi<T> {
    error?: string
    success: boolean
    payload?: T
}

const networkAdapterOptsDefaults: NetworkAdapterOpts = {
    addContentType: true,
    customContentType: "application/json",
};

export default function getNetworkAdapter(context?: NextPageContext | null, opts?: NetworkAdapterOpts): AxiosInstance {
    const headers: { [key: string]: string } = {};
    const options = {...networkAdapterOptsDefaults, ...opts};

    if (options.accessToken) {
        headers['X-Lote-Token'] = options.accessToken;
    }

    const controller = axios.create({
        baseURL: process.env.APIURL,
        responseType: "json",
        headers,
    });

    // Reload Page if User is not logged in
    controller.interceptors.response.use(val => val, error => {
        if (process.browser && error && error.response && error.response.status === 401) {
            Router.reload();
        }

        return error;
    })

    return controller;
}
