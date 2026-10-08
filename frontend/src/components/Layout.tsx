import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Icon from "./Icon";

const navigation = [{ to: "/projects", label: "Projects", icon: "projects" }, { to: "/issues", label: "All issues", icon: "issues" }, { to: "/account", label: "My account", icon: "account" }] as const;
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const section = navigation.find(item => pathname.startsWith(item.to))?.label ?? "Workspace";
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className={`sidebar ${menuOpen ? "is-open" : ""}`}>
      <NavLink to="/projects" className="brand"><span className="brand-mark"><Icon name="check" /></span>Issue Tracker</NavLink>
      <div className="workspace-label"><span className="workspace-icon">W</span><div>Your workspace<small>Make room for progress</small></div></div>
      <span className="nav-label">Workspace</span>
      <nav id="main-navigation" aria-label="Main navigation">{navigation.map(item => <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)}><Icon name={item.icon} />{item.label}</NavLink>)}</nav>
      <div className="sidebar-note"><span className="eyebrow">One step at a time</span><p>Turn the next issue into your next accomplishment.</p></div>
      <div className="sidebar-user"><span className="avatar">{user?.name.slice(0, 2).toUpperCase()}</span><div><strong>{user?.name}</strong><small>{user?.user_role}</small></div><button className="icon-button" aria-label="Log out" onClick={() => { logout(); navigate("/login"); }}><Icon name="logout" /></button></div>
    </aside>
    <div className="workspace-main"><header className="topbar"><button className="icon-button mobile-menu" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" /></button><span>Workspace <span className="breadcrumb-divider">/</span> <strong>{section}</strong></span><NavLink className="topbar-profile" to="/account"><span className="avatar small">{user?.name.slice(0, 2).toUpperCase()}</span><span>{user?.name}</span></NavLink></header>
      <main id="main-content" className="content" tabIndex={-1}><Outlet /></main>
    </div>
  </div>;
}
