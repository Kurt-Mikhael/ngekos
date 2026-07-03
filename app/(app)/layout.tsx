import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { SidebarMount } from "./_components/SidebarMount";
import { TopbarMount } from "./_components/TopbarMount";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-background">
      <SidebarMount
        role={user.role}
        userName={user.name}
        userSubtitle={user.role === "owner" ? "Owner" : "Tenant"}
      />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopbarMount userName={user.name} role={user.role} />
        <main className="flex-1 p-lg max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
