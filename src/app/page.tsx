import { auth } from "@/auth";
import { HomeLanding } from "@/components/marketing/home-landing";

export default async function HomePage() {
  const session = await auth();

  return <HomeLanding authenticated={!!session?.user} />;
}
