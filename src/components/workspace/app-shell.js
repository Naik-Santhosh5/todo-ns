"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { NavIcon } from "@/components/workspace/nav-icon";

const MAIN_LINKS = [
  { label: "Dashboard", href: "/app", icon: "dashboard" },
  { label: "Inbox", href: "/app/inbox", icon: "inbox" },
  { label: "All tasks", href: "/app/tasks", icon: "tasks" },
  { label: "Completed", href: "/app/completed", icon: "completed" },
  { label: "Trash", href: "/app/trash", icon: "trash" },
  { label: "Search", href: "/app/search", icon: "search" },
];

function isActive(pathname, href) {
  if (href === "/app") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function currentTitle(pathname, lists, categories) {
  const direct = MAIN_LINKS.find((item) => isActive(pathname, item.href));
  if (direct) return direct.label;
  if (pathname.startsWith("/app/settings")) return "Settings";
  const list = lists.find((item) => pathname === `/app/lists/${item.id}`);
  if (list) return list.name;
  const category = categories.find((item) => pathname === `/app/categories/${item.id}`);
  if (category) return category.name;
  return "Your workspace";
}

function Initials({ name, email }) {
  const value = name.trim() || email.trim();
  const initials = value.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "T";
  return <span className="user-avatar" aria-hidden="true">{initials}</span>;
}

export function AppShell({ children, user, theme, lists, categories }) {
  const pathname = usePathname();
  const menuButtonRef = useRef(null);
  const sidebarRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const title = currentTitle(pathname, lists, categories);

  useEffect(() => {
    if (menuOpen && window.matchMedia("(max-width: 800px)").matches) {
      sidebarRef.current?.querySelector("a")?.focus();
    }
  }, [menuOpen]);

  function closeMenu(event) {
    if (event.key === "Escape") {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  function navigateFromMenu() {
    if (menuOpen) menuButtonRef.current?.focus();
    setMenuOpen(false);
  }

  function renderLink(item, compact = false) {
    return (
      <Link
        className={`workspace-nav-link${isActive(pathname, item.href) ? " is-active" : ""}`}
        href={item.href}
        key={item.href}
        onClick={navigateFromMenu}
        aria-current={isActive(pathname, item.href) ? "page" : undefined}
        title={compact ? item.label : undefined}
      >
        {item.colorKey ? <span className={`category-color category-color-${item.colorKey}`} aria-hidden="true" /> : null}
        <NavIcon name={item.icon} />
        <span>{item.label}</span>
      </Link>
    );
  }

  return (
    <div className="app-shell" data-theme={theme} onKeyDown={closeMenu}>
      <a className="workspace-skip-link" href="#workspace-content">Skip to content</a>
      {menuOpen ? <button className="workspace-backdrop" type="button" aria-label="Close navigation menu" onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus(); }} /> : null}
      <aside ref={sidebarRef} id="workspace-navigation" className={`workspace-sidebar${menuOpen ? " is-open" : ""}`} aria-label="Workspace navigation">
        <Link className="workspace-brand brand" href="/app" onClick={navigateFromMenu}>
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>todo<span className="brand-ns"> NS</span></span>
        </Link>

        <nav className="workspace-nav" aria-label="Main">
          <span className="workspace-nav-label">Workspace</span>
          {MAIN_LINKS.map((item) => renderLink(item))}

          <div className="workspace-nav-group">
            <div className="workspace-section-heading"><span>My lists</span><span className="workspace-count">{lists.filter((list) => !list.is_inbox).length}</span></div>
            {lists.filter((list) => !list.is_inbox).map((list) => renderLink({ label: list.name, href: `/app/lists/${list.id}`, icon: "folder" }))}
            {lists.every((list) => list.is_inbox) ? <p className="workspace-nav-hint">Your lists will show here.</p> : null}
          </div>

          <div className="workspace-nav-group">
            <div className="workspace-section-heading"><span>Categories</span><span className="workspace-count">{categories.length}</span></div>
            {categories.map((category) => renderLink({ label: category.name, href: `/app/categories/${category.id}`, icon: "tag", colorKey: category.color_key }))}
            {categories.length === 0 ? <p className="workspace-nav-hint">Your categories will show here.</p> : null}
          </div>
        </nav>

        <div className="workspace-sidebar-footer">
          <Link className={`workspace-nav-link${isActive(pathname, "/app/settings") ? " is-active" : ""}`} href="/app/settings" onClick={navigateFromMenu} aria-current={isActive(pathname, "/app/settings") ? "page" : undefined}>
            <NavIcon name="settings" /><span>Settings</span>
          </Link>
          <div className="workspace-user">
            <Initials name={user.displayName} email={user.email} />
            <div className="workspace-user-copy"><span>{user.displayName || "Your account"}</span><small>{user.email}</small></div>
            <SignOutButton />
          </div>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-mobile-bar">
          <button className="workspace-menu-button" ref={menuButtonRef} type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="workspace-navigation" onClick={() => setMenuOpen((open) => !open)}>
            <NavIcon name={menuOpen ? "close" : "menu"} />
          </button>
          <span className="workspace-mobile-title">{title}</span>
          <Initials name={user.displayName} email={user.email} />
        </header>
        <main className="workspace-content" id="workspace-content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
