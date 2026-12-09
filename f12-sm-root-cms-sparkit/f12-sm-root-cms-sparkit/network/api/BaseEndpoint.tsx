import axios, { AxiosResponse } from "axios";
import { Session as NextAuthSession } from "next-auth";

// Extend the Session type to include accessToken
interface Session extends NextAuthSession {
  accessToken?: string;
}

interface FetchResponse {
  filename: any;
  success: boolean;
  error?: string[];
  data: any;
  meta: any;
}

abstract class EndpointClass {
  static BASE_URL = `${process.env.APIURL}/`;

  static METHODS = {
    GET: "GET",
    POST: "POST",
    PUT: "PUT",
    PATCH: "PATCH",
    DELETE: "DELETE",
  };

  url: string;
  method: string;
  params: any[];
  requires_input: boolean;
  set_input: boolean;

  constructor(path: string, method: string, input: boolean, params: any[]) {
    this.url = path;
    this.method = method;
    this.params = params;
    this.requires_input = input;
    this.set_input = false;
  }

  getPath(include_base: boolean = false): string {
    let call_url: string = this.url;

    // set parameters to url
    for (let i = 0; i < this.params.length; i++) {
      call_url = call_url.replace(`{{${i + 1}}}`, this.params[i].toString());
    }

    return include_base ? EndpointClass.BASE_URL + call_url : call_url;
  }

  interpretData(data: any): any {
    return data;
  }

  getInput(): object | null {
    return null;
  }

  serialize(obj: object): string {
    let str: string[] = [];
    for (let p in obj)
      if (obj.hasOwnProperty(p)) {
        str.push(
          encodeURIComponent(p) + "=" + encodeURIComponent((obj as any)[p])
        );
      }
    return str.join("&");
  }

  async fetch(
    token: string | Session | null = null,
    withCredentials: boolean = false,
    params: object = {}
  ): Promise<FetchResponse> {
    // Check input
    if (this.requires_input && !this.set_input) throw "Input not specified";

    // Data input
    let data: { [key: string]: any } | null = this.getInput();

    // Set parameters to url
    let call_url: string = this.getPath();

    // AXIOS CALL
    let headers: { [key: string]: string } = {
      "Content-Type": "application/x-www-form-urlencoded",
    };

    if (token) {
      if (typeof token === "string" || token instanceof String) {
        headers["X-Lote-Token"] = token as string; // is token
      } else if (token.accessToken) {
        headers = {
          "Content-Type": "application/json",
          Authorization: token.accessToken,
        }; // is session
      }
    }

    let axcall = axios.create({
      baseURL: EndpointClass.BASE_URL,
      withCredentials: withCredentials,
      responseType: "json",
      headers: headers,
    });

    try {
      let response: AxiosResponse<FetchResponse>;
      if (this.method === EndpointClass.METHODS.GET) {
        response = await axcall.get(call_url, { params: data });
      } else if (this.method === EndpointClass.METHODS.DELETE) {
        response = await axcall.delete(call_url, { params: data });
      } else if (this.method === EndpointClass.METHODS.POST) {
        response = await axcall.post(call_url, data, { params });
      } else if (this.method === EndpointClass.METHODS.PUT) {
        response = await axcall.put(call_url, this.serialize(data!), {
          params,
        });
      } else if (this.method === EndpointClass.METHODS.PATCH) {
        response = await axcall.patch(call_url, data, { params });
      } else {
        throw new Error("Invalid HTTP method");
      }

      if (!response.data) {
        throw "No data returned";
      } else {
        let r: FetchResponse = response.data;
        r.data = this.interpretData(r.data);
        return r;
      }
    } catch (error) {
      throw error;
    }
  }

  async fetchImgageAsBase64(
    token: string | Session | null = null,
    withCredentials: boolean = false,
    params: object = {}
  ): Promise<string> {
    // Check input
    if (this.requires_input && !this.set_input) throw "Input not specified";

    // Data input
    let data: { [key: string]: any } | null = this.getInput();

    // Set parameters to url
    let call_url: string = this.getPath();

    // AXIOS CALL
    let headers: { [key: string]: string } = {
      "Content-Type": "application/x-www-form-urlencoded",
    };

    if (token) {
      if (typeof token === "string" || token instanceof String) {
        headers["X-Lote-Token"] = token as string; // is token
      } else if (token.accessToken) {
        headers = {
          "Content-Type": "application/x-www-form-urlencoded",
          "X-Lote-Token": token.accessToken,
        }; // is session
      }
    }

    let axcall = axios.create({
      baseURL: EndpointClass.BASE_URL,
      withCredentials: withCredentials,
      responseType: "arraybuffer",
      headers: headers,
    });

    try {
      let response: AxiosResponse<any>;
      if (this.method === EndpointClass.METHODS.GET) {
        response = await axcall.get(call_url, { params: data });
      } else {
        response = await axcall.post(call_url, this.serialize(data!), {
          params,
        });
      }

      return Buffer.from(response.data, "binary").toString("base64");
    } catch (error) {
      throw error;
    }
  }

  async multipartPost(
    token: string | Session | null = null,
    withCredentials: boolean = false,
    params: object = {}
  ): Promise<FetchResponse> {
    // Check input
    if (this.requires_input && !this.set_input) throw "Input not specified";

    // Data input
    let data: { [key: string]: any } | null = this.getInput();

    // Set parameters to url
    let call_url: string = this.getPath();

    // AXIOS CALL
    let headers: { [key: string]: string } = {
      "Content-Type": "multipart/form-data",
    };

    if (token) {
      if (typeof token === "string" || token instanceof String) {
        headers["X-Lote-Token"] = token as string; // is token
      } else if (token.accessToken) {
        headers = {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token.accessToken}`,
        }; // is session
      }
    }

    let axcall = axios.create({
      baseURL: EndpointClass.BASE_URL,
      withCredentials: withCredentials,
      responseType: "json",
      headers: headers,
    });

    let fd = new FormData();
    for (const key in data!) {
      if (data.hasOwnProperty(key)) {
        fd.append(key, data[key]);
      }
    }

    try {
      const response: AxiosResponse<FetchResponse> = await axcall.post(
        call_url,
        fd,
        { params }
      );
      if (!response.data) {
        throw "No data returned";
      } else {
        let r: FetchResponse = response.data;
        r.data = this.interpretData(r.data);
        return r;
      }
    } catch (error) {
      throw error;
    }
  }
}

export default EndpointClass;
