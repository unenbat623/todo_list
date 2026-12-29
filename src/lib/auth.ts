import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { findUser } from "./db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ username: z.string(), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { username, password } = parsedCredentials.data;
          const user = (await findUser(username)) ?? (await findUser(username.trim())); // phone keyboards add a space

          if (!user) return null;

          const passwordsMatch = await bcrypt.compare(password, user.password);
          if (passwordsMatch) {
            return {
              id: user.id,
              name: user.username,
              theme: user.theme,
            };
          }
        }

        return null;
      },
    }),
  ],
});
