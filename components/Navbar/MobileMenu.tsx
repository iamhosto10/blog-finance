"use client";

import { MenuIcon, XIcon, ChevronRight, ChevronDown } from "lucide-react";
import Logo from "./Logo";
import SocialIcon, { SocialNetwork } from "../SocialIcon";
import Link from "next/link";
import React, { useState } from "react";
import { trackEvent } from "@/lib/gtag";

type SubCategory = { label: string; href: string };

interface MenuItem {
  label: string;
  href: string;
  subCategories: SubCategory[];
}

interface MobileMenuProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  menuItems: MenuItem[];
}

export default function MobileMenu({
  open,
  setOpen,
  menuItems,
}: MobileMenuProps) {
  const [activeMenu, setActiveMenu] = useState("");

  return (
    <>
      <div className="h-24">
        <nav className="flex items-center justify-between px-4 py-3 bg-primary-background rounded-t-2xl max-h-12">
          <Logo small />
          {/* Logo pequeño se importa desde el padre */}
          <div className="flex items-center gap-4">
            {/* <SearchIcon className="text-primary w-6 h-6 cursor-pointer" /> */}
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              className="p-2 -m-2 cursor-pointer"
            >
              {open ? (
                <XIcon className="w-6 h-6 text-primary" />
              ) : (
                <MenuIcon className="w-6 h-6 text-primary" />
              )}
            </button>
          </div>
        </nav>
      </div>
      {open && (
        <div className="h-screen bg-background p-4">
          <h2 className="text-primary font-bold mb-4 uppercase">Categorías</h2>
          <ul className="space-y-4">
            {menuItems.map((item) => {
              const active = activeMenu === item.label;
              return (
                <React.Fragment key={item.label}>
                  <li
                    key={item.label}
                    className="flex justify-between text-secondary font-semibold border-b border-secondary pb-2 cursor-pointer hover:underline"
                  >
                    <Link
                      href={item.href}
                      className="w-full"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>

                    <button
                      type="button"
                      aria-label={
                        active
                          ? `Contraer ${item.label}`
                          : `Expandir ${item.label}`
                      }
                      aria-expanded={active}
                      onClick={() => setActiveMenu(active ? "" : item.label)}
                      className="p-1 -m-1 cursor-pointer"
                    >
                      {active ? <ChevronDown /> : <ChevronRight />}
                    </button>
                  </li>
                  {active && (
                    <ul className="pl-3 py-2 space-y-2">
                      {item.subCategories.map((sub, idx) => (
                        <li key={idx}>
                          <Link
                            href={sub.href}
                            onClick={() => setOpen(false)}
                            className="block w-full py-1 text-sm text-tertiary hover:text-secondary"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </React.Fragment>
              );
            })}
          </ul>

          <div className="mt-6 pt-4 border-t border-secondary/20 space-y-2.5">
            <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Accesos rápidos
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Guías por meta", href: "/guias" },
                { label: "Recursos PRO", href: "/recursos" },
                { label: "Anúnciate", href: "/anunciate" },
              ].map((shortcut) => (
                <Link
                  key={shortcut.href}
                  href={shortcut.href}
                  onClick={() => {
                    trackEvent("mobile_menu_quick_link", {
                      target_href: shortcut.href,
                    });
                    setOpen(false);
                  }}
                  className="rounded-xl border border-secondary/20 bg-primary-foreground px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:border-primary"
                >
                  {shortcut.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <div className="flex flex-wrap items-end justify-end gap-2 max-w-full bg-background rounded-b-4xl">
              {(["Facebook", "Instagram", "Youtube"] as SocialNetwork[]).map(
                (network) => (
                  <SocialIcon
                    key={network}
                    network={network}
                    className="w-6 h-6 fill-accent"
                  />
                ),
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
