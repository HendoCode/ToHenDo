import { NavLink } from "react-router-dom";
import type { User } from "../../api/types.ts";
import clsx from "clsx";

type Props = {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
};

const NAV = [
  { to: "/", label: "Dashboard", icon: "⬡" },
  { to: "/calendar", label: "Calendar", icon: "📅" },
  { to: "/kanban", label: "Board", icon: "🗂" },
  { to: "/envelopes", label: "Envelopes", icon: "✉️" },
  { to: "/accounts", label: "Accounts", icon: "🏦" },
  { to: "/import", label: "Import", icon: "⬆️" },
];

export function AppShell({ user, onLogout, children }: Props) {
  return (
    <div className="flex h-screen flex-col md:flex-row overflow-hidden">
      {/* Sidebar (desktop) / Bottom nav (mobile) */}
      <nav className="
        fixed bottom-0 left-0 right-0 z-20 flex flex-row bg-gray-900 border-t border-gray-800
        md:static md:flex-col md:w-16 md:border-t-0 md:border-r md:h-full
        lg:w-56
      ">
        {/* Logo — hidden on mobile */}
        <div className="hidden md:flex items-center justify-center lg:justify-start px-3 py-4 border-b border-gray-800">
          <span className="text-brand-500 font-bold text-lg lg:text-xl">T$</span>
          <span className="hidden lg:block ml-2 font-semibold text-white">ToHenDo</span>
        </div>

        {/* Nav links */}
        <div className="flex flex-row md:flex-col flex-1 overflow-x-auto md:overflow-x-visible md:mt-2">
          {NAV.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                clsx(
                  "flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 px-2 md:px-3 py-2 md:py-2.5 flex-1 md:flex-none md:mx-2 md:rounded-lg text-xs md:text-sm transition-colors",
                  isActive
                    ? "text-brand-500 bg-brand-500/10"
                    : "text-gray-400 hover:text-gray-100 hover:bg-gray-800"
                )
              }
            >
              <span className="text-base md:text-lg">{icon}</span>
              <span className="hidden lg:block">{label}</span>
              <span className="md:hidden text-[10px]">{label}</span>
            </NavLink>
          ))}
        </div>

        {/* User — desktop only */}
        <div className="hidden md:flex items-center gap-2 p-3 border-t border-gray-800 mt-auto">
          {user.avatar_url && (
            <img src={user.avatar_url} alt="" className="w-7 h-7 rounded-full" />
          )}
          <span className="hidden lg:block text-xs text-gray-400 truncate flex-1">{user.email}</span>
          <button
            onClick={onLogout}
            className="hidden lg:block text-xs text-gray-500 hover:text-red-400 transition-colors"
          >
            Out
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-16 md:pb-0 bg-gray-950">
        {children}
      </main>
    </div>
  );
}
