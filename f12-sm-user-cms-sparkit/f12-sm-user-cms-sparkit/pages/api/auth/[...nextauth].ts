import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { NextApiRequest, NextApiResponse } from "next";
import getNetworkAdapter from "../../../network/networkAdapter";

export interface IUser {
    email: string;
    roles: string;
    orgId: string;
    id: string;
    token: string;
    module: string;
    profileImageUrl: string;
    shortCode: string;
    teacher: string;
    teacherId: string;
    academicId: string,
    academicData: string,
}

interface ILoginCredentials {
    pn: string;
    p: string;
    sc: string;
    ial: string;
}

interface ICredentials {
    pn: string;
    p: string;
    sc?: string;
    ial?: string;
}

const providers = [
    CredentialsProvider({
        name: "Credentials",
        credentials: {
            pn: { label: "Username", type: "text", placeholder: "jane@doe.com" },
            p: { label: "Password", type: "password" },
            sc: { label: "Short Code", type: "text" },
            ial: { label: "Is Association Login", type: "text" }
        },
        async authorize(credentials: Record<"pn" | "p" | "sc" | "ial", string> | undefined, req) {
            if (!credentials) {
                return null;
            }

            const loginCredentials: ILoginCredentials = {
                pn: credentials.pn,
                p: credentials.p,
                sc: credentials.sc ?? '',
                ial: credentials.ial ?? ''
            };

            try {
                const networkAdapter = await getNetworkAdapter(null, { addContentType: false });
                const res = await networkAdapter.post<any>("/user/cms/login", {
                    pn: loginCredentials.pn,
                    p: loginCredentials.p,
                    sc: loginCredentials.sc,
                    ial: loginCredentials.ial
                });

                if (res.data.success) {
                    const userData: IUser = {
                        id: res.data.data.u.i,
                        email: res.data.data.u.e,
                        roles: res.data.data.u.r,
                        orgId: res.data.data.oi,
                        token: res.data.data.token,
                        module: '',
                        profileImageUrl: res.data.data.u.im,
                        shortCode: '',
                        teacher: res.data.data.or,
                        teacherId: res.data.data.u.i,
                        academicId: res.data.data.ai,
                        academicData: res.data.data.ad,
                    };
                    return userData;
                }
                return null;
            } catch (e) {
                console.error("Login error:", e);
                throw e;
            }
        },
    }),
];

const session = {
    jwt: true,
    maxAge: 30 * 24 * 60 * 60,
};

const callbacks = {
    jwt: async ({ token, user }: { token: any, user: any }) => {
        if (user) {
            token.accessToken = user.token;
            token.roles = user.roles;
            token.orgId = user.orgId;
            token.profileImageUrl = user.profileImageUrl ?? user.im ?? "";
            token.shortCode = user.shortCode;
            token.teacher = user.teacher;
            token.teacherId = user.teacherId;
            token.academicId = user.academicId;
            token.academicData = user.academicData;
        }
        return token;
    },
    session: async ({ session, token }: { session: any, token: any }) => {
        session.orgId = token.orgId;
        session.accessToken = token.accessToken;
        session.roles = token.roles;
        session.profileImageUrl = token.profileImageUrl;
        session.shortCode = token.shortCode;
        session.teacher = token.teacher;
        session.teacherId = token.teacherId;
        session.academicId = token.academicId;
        session.academicData = token.academicData;
        return session;
    },
    redirect: async ({ url, baseUrl }: { url: string, baseUrl: string }) => {
        if (url.startsWith("/")) return `${baseUrl}${url}`;
        try {
            const parsed = new URL(url);
            if (parsed.origin === baseUrl) return url;
        } catch {}
        return baseUrl;
    },
};

const pages = {
    signOut: "/auth/login",
};

const isLocalUserPort = (process.env.NEXTAUTH_URL || "").includes(":3002");

const opts: NextAuthOptions = {
    providers,
    callbacks,
    session,
    pages,
    secret: process.env.NEXTAUTH_SECRET,
    ...(isLocalUserPort
        ? {
              cookies: {
                  sessionToken: {
                      name: "f12-user.session-token",
                      options: { httpOnly: true, sameSite: "lax", path: "/", secure: false },
                  },
                  callbackUrl: {
                      name: "f12-user.callback-url",
                      options: { sameSite: "lax", path: "/", secure: false },
                  },
                  csrfToken: {
                      name: "f12-user.csrf-token",
                      options: { httpOnly: true, sameSite: "lax", path: "/", secure: false },
                  },
              },
          }
        : {}),
};

export default async (req: NextApiRequest, res: NextApiResponse) => {
    try {
        await NextAuth(req, res, opts);
    } catch (error) {
        console.error("NextAuth error:", error);
        res.status(500).end();
    }
};
