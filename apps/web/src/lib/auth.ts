import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// The NestJS API URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "higgs-super-secret-nextauth-key-32-chars-min",
  pages: {
    signIn: "/sign-in",
    newUser: "/sign-up",
  },
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const email = String(credentials.email).toLowerCase().trim();
          const password = String(credentials.password);

          const res = await fetch(`${API_URL}/api/v1/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });

          if (!res.ok) return null;

          const data = await res.json();
          // Return user object and token for JWT callback
          return {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            mode: data.user.mode,
            accessToken: data.accessToken,
          };
        } catch (error) {
          return null;
        }
      },

    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.mode = (user as any).mode;
        token.accessToken = (user as any).accessToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        (session as any).user.mode = token.mode as string;
        (session as any).user.accessToken = token.accessToken as string;
        (session as any).accessToken = token.accessToken as string;
      }
      return session;
    },
  },
});
