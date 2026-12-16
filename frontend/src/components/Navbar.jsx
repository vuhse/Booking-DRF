import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  Sun,
  Moon,
  LogOut,
  CalendarDays,
  Compass,
  X,
} from "lucide-react";
import { useState } from "react";
import { S } from "../strings";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../context/useTheme";
export function Navbar() {
  const { user, logout } = useAuth(),
    [theme, toggle] = useTheme(),
    [open, setOpen] = useState(false),
    navigate = useNavigate(),
    location = useLocation();
  const leave = async () => {
    await logout();
    navigate("/login");
  };
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link className="brand" to="/" aria-label="Место — главная">
          <span className="brand-mark">м</span>
          {S.brand}
          <span className="brand-dot">.</span>
        </Link>
        <button
          className="icon-button mobile-toggle"
          aria-label={open ? "Закрыть меню" : S.menu}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav-links is-open" : "nav-links"}>
          <Link
            className={location.pathname === "/" ? "active" : ""}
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
                to="/bookings"
                onClick={() => setOpen(false)}
              >
                <CalendarDays size={17} />
                {S.navBookings}
              </Link>
              <Link to="/resources/new" onClick={() => setOpen(false)}>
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
              <button className="button button--quiet nav-auth" onClick={leave}>
                <LogOut size={16} />
                {S.logout}
              </button>
            </>
          ) : (
            <>
              <Link className="nav-login" to="/login">
                {S.login}
              </Link>
              <Link
                className="button button--primary nav-register"
                to="/register"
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
