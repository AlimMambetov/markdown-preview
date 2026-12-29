"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function PageTransition({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const ref = useRef<HTMLDivElement>(null);
	const first = useRef(true);

	useEffect(() => {
		if (first.current) {
			first.current = false;
			return;
		}
		// сбрасываем скролл наверх при смене страницы
		window.scrollTo(0, 0);
	}, [pathname]);

	return (
		<div ref={ref} className="page-transition">
			{children}
		</div>
	);
}