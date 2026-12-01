import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-8">
      <h2 className="text-lg font-semibold text-slate-800">
        Warehouse Management System
      </h2>

      <Menu as="div" className="relative">
        <MenuButton className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <User size={18} />
          </div>

          <span className="text-sm font-medium text-slate-700">
            {user?.username || "User"}
          </span>
          <ChevronDown size={16} className="text-slate-500" />
        </MenuButton>

        <MenuItems
          anchor="bottom end"
          className="z-50 mt-2 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg focus:outline-none"
        >
          <MenuItem>
            <button
              onClick={logout}
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 data-focus:bg-slate-100"
            >
              <LogOut size={16} />
              Logout
            </button>
          </MenuItem>
        </MenuItems>
      </Menu>
    </header>
  );
}

export default Header;
