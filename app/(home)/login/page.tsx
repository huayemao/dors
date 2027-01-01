import { Metadata } from "next";
import { redirect } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { isServerAuthenticated } from "@/lib/server/auth/credentials";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "管理员登录",
  robots: { index: false, follow: false },
};

function sanitizeNextPath(raw?: string): string {
  if (!raw || typeof raw !== "string") return "/admin";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/login")) {
    return "/admin";
  }
  return trimmed;
}

export default async function LoginPage(props: {
  searchParams?: Promise<{ next?: string }>;
}) {
  const params = (await props.searchParams) || {};
  const nextPath = sanitizeNextPath(params.next);

  const authed = await isServerAuthenticated();
  if (authed) {
    redirect(nextPath);
  }

  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={6}>
      <Center axis="horizontal">
        <LoginForm nextPath={nextPath} />
      </Center>
    </Section>
  );
}
