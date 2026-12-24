import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";

function formatRole(role) {
  if (!role) {
    return "Pengguna";
  }

  return (
    role.charAt(0).toUpperCase() +
    role.slice(1)
  );
}

export default function Header() {
  const navigate = useNavigate();

  const {
    user,
    profile,
    role,
    signOut,
  } = useAuth();

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState("");

  const displayName =
    profile?.full_name ||
    user?.email ||
    "Pengguna Bunbun OS";

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    try {
      setLoggingOut(true);
      setLogoutError("");

      await signOut();

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Gagal logout:",
        error
      );

      setLogoutError(
        error.message ||
          "Logout gagal. Silakan coba lagi."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="bg-white px-3 py-3 sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-10 rounded-xl lg:hidden" />
          <h2 className="text-lg font-semibold tracking-tight text-espresso">Bunbun OS</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block sm:text-right">
            <p className="font-semibold text-espresso">
              {displayName}
            </p>

            <p className="text-sm text-muted">
              {formatRole(role)}
            </p>
          </div>

          <Button
  onClick={handleLogout}
  disabled={loggingOut}
  className="
    !bg-espresso
    !text-white
    hover:!bg-roast
    focus:!ring-2
    focus:!ring-oat
  "
>
  {loggingOut
    ? "Keluar..."
    : "Keluar"}
</Button>
        </div>
      </div>

      {logoutError && (
        <div className="mt-4 rounded-lg border border-[#EECFCA] bg-linen p-3 text-sm text-[#C97B78]">
          {logoutError}
        </div>
      )}
    </header>
  );
}