import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Sun, Moon, LogOut, CalendarDays, Compass, X } from "lucide-react";
import { useEffect, useState } from "react";
import { S } from "../strings";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
import { useToast } from "../context/useToast";
export function Navbar() {
  const { user, logout } = useAuth(),
    [theme, toggle] = useTheme(),
    [open, setOpen] = useState(false),
    navigate = useNavigate(),
    location = useLocation(),
    toast = useToast(),
    [logoutBusy, setLogoutBusy] = useState(false);
  const leave = async () => {
    if (logoutBusy) return;
    setLogoutBusy(true);
    try {
      await logout();
    } catch (error) {
      toast.notify(error.message, "error");
    } finally {
      setOpen(false);
      navigate("/login");
      setLogoutBusy(false);
    }
  };
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link
          className="brand"
          to="/"
          aria-label="Место — главная"
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark">м</span>
          {S.brand}
          <span className="brand-dot">.</span>
        </Link>
        <button
          className="icon-button mobile-toggle"
          aria-label={open ? "Закрыть меню" : S.menu}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="primary-navigation"
          className={open ? "nav-links is-open" : "nav-links"}
          aria-label="Основная навигация"
        >
          <Link
            className={location.pathname === "/" ? "active" : ""}
            aria-current={location.pathname === "/" ? "page" : undefined}
            to="/"
            onClick={() => setOpen(false)}
          >
            <Compass size={17} />
            {S.navResources}
          </Link>
          {user && (
            <>
              <Link
                className={location.pathname === "/bookings" ? "active" : ""}
                aria-current={location.pathname === "/bookings" ? "page" : undefined}
                to="/bookings"
                onClick={() => setOpen(false)}
              >
                <CalendarDays size={17} />
                {S.navBookings}
              </Link>
              <Link
                to="/resources/new"
                aria-current={
                  location.pathname === "/resources/new" ? "page" : undefined
                }
                onClick={() => setOpen(false)}
              >
                Добавить место
              </Link>
            </>
          )}
          <button
            className="icon-button theme-button"
            onClick={toggle}
            aria-label={S.theme}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {user ? (
            <>
              <span className="user-chip">
                <span className="avatar">{user.name?.[0]?.toUpperCase()}</span>
                {user.name}
              </span>
              <button
                className="button button--quiet nav-auth"
                disabled={logoutBusy}
                aria-busy={logoutBusy}
                onClick={leave}
              >
                <LogOut size={16} />
                {S.logout}
              </button>
            </>
          ) : (
            <>
              <Link
                className="nav-login"
                to="/login"
                aria-current={location.pathname === "/login" ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {S.login}
              </Link>
              <Link
                className="button button--primary nav-register"
                to="/register"
                aria-current={
                  location.pathname === "/register" ? "page" : undefined
                }
                onClick={() => setOpen(false)}
              >
                {S.register}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
