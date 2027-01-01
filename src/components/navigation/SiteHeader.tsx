"use client";

import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Hash, Home, Library, Search } from "lucide-react";
import { FavoritesLink } from "@/components/favorites";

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
	const navRef = useRef<HTMLElement>(null);
	const indicatorRef = useRef<HTMLSpanElement>(null);
	const mobileNavRef = useRef<HTMLElement>(null);
	const mobileIndicatorRef = useRef<HTMLSpanElement>(null);

	const openSidebar = () => {
		window.dispatchEvent(new Event("sidebar-toggle"));
	};

	useEffect(() => {
		const nav = navRef.current;
		const ind = indicatorRef.current;
		if (!nav || !ind) return;

		const update = () => {
			const active = nav.querySelector<HTMLElement>(
				".site-header__link--active"
			);
			if (!active) {
				ind.style.opacity = "0";
				return;
			}
			const navRect = nav.getBoundingClientRect();
			const linkRect = active.getBoundingClientRect();
			ind.style.opacity = "1";
			ind.style.width = `${linkRect.width}px`;
			ind.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
		};

		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, [pathname]);

	useEffect(() => {
		const nav = mobileNavRef.current;
		const ind = mobileIndicatorRef.current;
		if (!nav || !ind) return;

		const update = () => {
			const active = nav.querySelector<HTMLElement>(
				".mobile-nav__item--active"
			);
			if (!active) {
				ind.style.opacity = "0";
				return;
			}
			const navRect = nav.getBoundingClientRect();
			const itemRect = active.getBoundingClientRect();
			ind.style.opacity = "1";
			ind.style.width = `${itemRect.width}px`;
			ind.style.transform = `translateX(${itemRect.left - navRect.left}px)`;
		};

		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, [pathname]);

	return (
		<>
			<header className="site-header">
				<nav
					ref={navRef}
					className="site-header__nav"
					aria-label="Навигация"
				>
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
					<FavoritesLink />
					<span
						ref={indicatorRef}
						className="site-header__indicator"
						aria-hidden="true"
					/>
				</nav>
			</header>

			<nav
				ref={mobileNavRef}
				className="mobile-nav"
				aria-label="Мобильная навигация"
			>
				<button
					type="button"
					className="mobile-nav__item mobile-nav__item--action"
					onClick={openSidebar}
					title="Меню"
				>
					<span className="mobile-nav__icon" aria-hidden="true">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<line x1="4" x2="20" y1="12" y2="12" />
							<line x1="4" x2="20" y1="6" y2="6" />
							<line x1="4" x2="20" y1="18" y2="18" />
						</svg>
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
				<span
					ref={mobileIndicatorRef}
					className="mobile-nav__indicator"
					aria-hidden="true"
				/>
			</nav>
		</>
	);
}