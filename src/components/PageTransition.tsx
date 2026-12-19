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
		const el = ref.current;
		if (!el) return;

		// перезапуск анимации без перемонтирования
		el.classList.remove("page-transition--run");
		// reflow
		void el.offsetWidth;
		el.classList.add("page-transition--run");
	}, [pathname]);

	return (
		<div ref={ref} className="page-transition">
			{children}
		</div>
	);
}