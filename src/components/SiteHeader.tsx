"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hash, Home, Library, Menu, Search } from "lucide-react";

type NavItem = {
	href: string;
	label: string;
	icon: React.ComponentType<{ size?: number; className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
	{ href: "/", label: "Главная", icon: Home },
	{ href: "/collections", label: "Подборки", icon: Library },
	{ href: "/tags", label: "Теги", icon: Hash },
	{ href: "/search", label: "Поиск", icon: Search },
];

function isActive(pathname: string | null, href: string): boolean {
	if (!pathname) return false;
	if (href === "/") return pathname === "/";
	return pathname === href || pathname.startsWith(href + "/");
}

export function SiteHeader() {
	const pathname = usePathname();

	const openSidebar = () => {
		window.dispatchEvent(new Event("sidebar-toggle"));
	};

	return (
		<>
			<header className="site-header">
				<nav className="site-header__nav" aria-label="Навигация">
					{NAV_ITEMS.map((item) => {
						const Icon = item.icon;
						const active = isActive(pathname, item.href);
						return (
							<Link
								key={item.href}
								href={item.href}
								className={`site-header__link${active ? " site-header__link--active" : ""}`}
								aria-current={active ? "page" : undefined}
							>
								<Icon size={16} />
								{item.label}
							</Link>
						);
					})}
				</nav>
			</header>

			<nav className="mobile-nav" aria-label="Мобильная навигация">
				<button
					type="button"
					className="mobile-nav__item mobile-nav__item--action"
					onClick={openSidebar}
					title="Меню"
				>
					<span className="mobile-nav__icon" aria-hidden="true">
						<Menu size={20} />
					</span>
					<span className="mobile-nav__label">Меню</span>
				</button>

				{NAV_ITEMS.map((item) => {
					const Icon = item.icon;
					const active = isActive(pathname, item.href);
					return (
						<Link
							key={item.href}
							href={item.href}
							className={`mobile-nav__item${active ? " mobile-nav__item--active" : ""}`}
							aria-current={active ? "page" : undefined}
							title={item.label}
						>
							<span className="mobile-nav__icon" aria-hidden="true">
								<Icon size={20} />
							</span>
							<span className="mobile-nav__label">{item.label}</span>
						</Link>
					);
				})}
			</nav>
		</>
	);
}