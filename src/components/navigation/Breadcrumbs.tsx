import { Link } from "next-view-transitions";

export function Breadcrumbs({
	items,
}: {
	items: { label: string; href: string }[];
}) {
	return (
		<nav className="breadcrumbs" aria-label="Хлебные крошки">
			{items.map((item, i) => {
				const isLast = i === items.length - 1;
				return (
					<span key={item.href} className="breadcrumbs__item">
						{isLast ? (
							<span className="breadcrumbs__current">{item.label}</span>
						) : (
							<Link href={item.href}>{item.label}</Link>
						)}
						{!isLast && <span className="breadcrumbs__sep">/</span>}
					</span>
				);
			})}
		</nav>
	);
}