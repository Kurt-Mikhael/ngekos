import Link from "next/link";

export type NavItem = {
  href: string;
  label: string;
  icon: string;
};

const OWNER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/rooms", label: "Rooms", icon: "door_front" },
  { href: "/payments", label: "Payments", icon: "payments" },
  { href: "/complaints", label: "Complaints", icon: "report_problem" },
  { href: "/chat", label: "Group Chat", icon: "forum" },
];

const TENANT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/rooms", label: "Rooms", icon: "door_front" },
  { href: "/payments", label: "Payments", icon: "payments" },
  { href: "/complaints", label: "Complaints", icon: "report_problem" },
  { href: "/chat", label: "Group Chat", icon: "forum" },
];

export function Sidebar({
  role,
  pathname,
  userName,
  userSubtitle,
  avatarUrl,
}: {
  role: "owner" | "tenant";
  pathname: string;
  userName: string;
  userSubtitle: string;
  avatarUrl?: string;
}) {
  const nav = role === "owner" ? OWNER_NAV : TENANT_NAV;

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-outline-variant bg-surface-container-low z-40 lg:flex">
      <div className="px-lg py-xl">
        <Link href="/dashboard" className="flex items-center gap-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "20px", fontVariationSettings: "'FILL' 1" }}
            >
              apartment
            </span>
          </div>
          <div>
            <h1 className="text-lg font-black leading-tight text-primary">
              NgeKos
            </h1>
            <p className="text-xs text-on-surface-variant -mt-0.5">
              {role === "owner" ? "Owner Console" : "Tenant Console"}
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-md">
        {nav.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link"
              data-active={active}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: "20px",
                  fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-md mt-auto pb-xl">
        {role === "owner" && (
          <button
            type="button"
            className="btn btn-sm w-full"
            onClick={() => alert("Quick add coming soon")}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "18px" }}
            >
              add
            </span>
            Add New Room
          </button>
        )}
        <div className="mt-md border-t border-outline-variant pt-md">
          <div className="flex items-center gap-md px-sm py-sm">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={userName}
                className="h-9 w-9 rounded-full object-cover border border-outline-variant"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-primary font-bold">
                {initials(userName)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-on-surface">
                {userName}
              </p>
              <p className="truncate text-[11px] uppercase tracking-wider text-on-surface-variant">
                {userSubtitle}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
