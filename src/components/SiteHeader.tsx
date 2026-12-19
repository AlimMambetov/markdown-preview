"use client";

import Link from "next/link";

type NavItem = {
	href: string;
	label: string;
	icon: string;
};

const NAV_ITEMS: NavItem[] = [
	{ href: "/", label: "Главная", icon: "🏠" },
	{ href: "/collections", label: "Подборки", icon: "📚" },
];

export function SiteHeader() {
	const openSidebar = () => {
		window.dispatchEvent(new Event("sidebar-toggle"));
	};

	return (
		<>
			<header className="site-header">
				<nav className="site-header__nav" aria-label="Навигация">
					{NAV_ITEMS.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className="site-header__link"
						>
							{item.label}
						</Link>
					))}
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
						☰
					</span>
					<span className="mobile-nav__label">Меню</span>
				</button>

				{NAV_ITEMS.map((item) => (
					<Link
						key={item.href}
						href={item.href}
						className="mobile-nav__item"
						title={item.label}
					>
						<span className="mobile-nav__icon" aria-hidden="true">
							{item.icon}
						</span>
						<span className="mobile-nav__label">{item.label}</span>
					</Link>
				))}
			</nav>
		</>
	);
}