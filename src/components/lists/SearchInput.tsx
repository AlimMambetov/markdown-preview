"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function SearchInput({ initial = "" }: { initial?: string }) {
	const router = useRouter();
	const [value, setValue] = useState(initial);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const didMount = useRef(false);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const t = setTimeout(() => {
			inputRef.current?.focus({ preventScroll: true });
		}, 50);
		return () => clearTimeout(t);
	}, []);

	useEffect(() => {
		if (!didMount.current) {
			didMount.current = true;
			return;
		}
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			const q = value.trim();
			const url = q ? `/search?q=${encodeURIComponent(q)}` : "/search";
			router.replace(url);
		}, 200);
		return () => {
			if (timer.current) clearTimeout(timer.current);
		};
	}, [value, router]);

	return (
		<form
			className="search__form"
			onSubmit={(e) => {
				e.preventDefault();
				const q = value.trim();
				router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
			}}
		>
			<span className="search__icon" aria-hidden="true">
				<Search size={16} />
			</span>
			<input
				ref={inputRef}
				type="search"
				className="search__input"
				placeholder="Поиск по заметкам…"
				value={value}
				onChange={(e) => setValue(e.target.value)}
				aria-label="Поиск по заметкам"
			/>
		</form>
	);
}