"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const onScroll = () => {
			setVisible(window.scrollY > 300);
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	if (!visible) return null;

	return (
		<button
			type="button"
			className="scroll-top"
			onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
			aria-label="Наверх"
			title="Наверх"
		>
			<ArrowUp size={18} />
		</button>
	);
}