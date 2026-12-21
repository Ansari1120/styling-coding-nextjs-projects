import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { connect } from "@/lib/mongo.config";
import { User } from "@/model/userModel";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import prisma from "@/lib/prismaClient";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { SessionStrategy } from "next-auth";
const GUEST_EMAIL = "guest@blogista.app";
const GUEST_MAX_AGE = 60 * 60; // guest sessions last 1 hour
export const options: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID as string,
      clientSecret: process.env.GITHUB_SECRET as string,
      authorization: { params: { scope: "read:user user:email" } },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID as string,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET as string,
    }),
    CredentialsProvider({
      id: "guest",
      name: "Guest",
      credentials: {},
      async authorize() {
        // Read-only guest: no database access, no input required.
        return { id: "guest", name: "Guest", email: GUEST_EMAIL };
      },
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "E-mail:",
          type: "email",
          placeholder: "Enter Your E-mail",
        },
        password: {
          label: "Password:",
          type: "password",
          placeholder: "Enter your password",
        },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }
        const headersList = headers();
        const referer = headersList.get("referer");

        if (referer === `${process.env.BASE_URL}/admin`) {
          const user = await prisma.admin.findUnique({
            where: {
              email: credentials.email,
            },
          });

          if (!user || !user?.hashedPassword) {
            throw new Error("Invalid credentials");
          }
          const isCorrectPassword = await bcrypt.compare(
            credentials.password,
            user.hashedPassword
          );

          if (!isCorrectPassword) {
            throw new Error("Invalid credentials");
          }
          return user;
        } else {
          await connect();
          const user = await User.findOne({ email: credentials?.email });
          if (user) {
            // Any object returned will be saved in `user` property of the JWT
            return user;
          } else {
            return null;
            // If you return null then an error will be displayed advising the user to check their details.

            // You can also Reject this callback with an Error thus the user will be sent to the error page with the error message as a query parameter
          }
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt" as SessionStrategy,
    maxAge: 60 * 60 * 3,
  },
  jwt: {
    maxAge: 60 * 60 * 3,
  },
  callbacks: {
    async signIn({ user, account, profile, email }) {
      try {
        if (account?.provider === "guest") return true;
        if (account?.provider !== "credentials" && !user.email) return false;
        const headersList = headers();
        const referer = headersList.get("referer");
        if (referer === `${process.env.BASE_URL}/admin`) {
          const findUser = await prisma.admin.findUnique({
            where: {
              email: user.email || undefined,
            },
          });
          if (findUser) {
            return true;
          }
          await prisma.admin.create({
            data: {
              name: user.name,
              email: user.email as string,
            },
          });
          return true;
        } else {
          await connect();

          const findUser = await User.findOne({ email: user.email });

          if (findUser) {
            return true;
          }
          await User.create({ name: user.name, email: user.email });
          return true;
        }
      } catch (error) {
        console.error("signIn error");
        return false;
      }
    },

    session: ({ session, token }) => {
      const guestExp = token.guestExp as number | undefined;
      return {
        ...session,
        ...(token.isGuest === true && guestExp
          ? { expires: new Date(guestExp).toISOString() }
          : {}),
        user: {
          ...session.user,
          id: token.id,
          randomKey: token.randomKey,
          isGuest: token.isGuest === true,
        },
      };
    },
    jwt: async ({ token, user, trigger }) => {
      // Client called useSession().update() after saving settings. Never trust the
      // payload: re-read name and photo from the database for this token's email.
      if (trigger === "update" && token.email && token.isGuest !== true) {
        try {
          await connect();
          const u: any = await User.findOne({ email: token.email });
          if (u) {
            token.name = u.name;
            token.picture = u.avtar || null;
          } else {
            const a = await prisma.admin.findUnique({ where: { email: token.email } });
            if (a) {
              token.name = a.name ?? token.name;
              token.picture = a.image || null;
            }
          }
        } catch {
          /* keep the old values */
        }
        return token;
      }
      if (user) {
        const u = user as unknown as any;
        if (u.id === "guest" && u.email === GUEST_EMAIL) {
          return {
            ...token,
            id: "guest",
            isGuest: true,
            guestExp: Date.now() + GUEST_MAX_AGE * 1000,
          };
        }
        return {
          ...token,
          id: u.id,
          randomKey: u.randomKey,
          // Email/password accounts store the photo as `avtar`; admins as `image`.
          picture: u.image ?? u.avtar ?? token.picture,
        };
      }
      return token;
    },
      },
};
