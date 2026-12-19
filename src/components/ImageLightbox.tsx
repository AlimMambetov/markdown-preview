"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

type State = {
	src: string;
	alt: string;
} | null;

export function ImageLightbox() {
	const [state, setState] = useState<State>(null);
	const [scale, setScale] = useState(1);
	const [offset, setOffset] = useState({ x: 0, y: 0 });
	const dragging = useRef(false);
	const dragStart = useRef({ x: 0, y: 0 });

	const close = useCallback(() => {
		setState(null);
		setScale(1);
		setOffset({ x: 0, y: 0 });
	}, []);

	// клик по картинкам внутри контента
	useEffect(() => {
		const handler = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			if (target.tagName !== "IMG") return;
			const img = target as HTMLImageElement;
			// игнорируем картинки внутри самого лайтбокса
			if (img.closest(".lightbox")) return;
			e.preventDefault();
			setState({ src: img.src, alt: img.alt });
			setScale(1);
			setOffset({ x: 0, y: 0 });
		};
		document.addEventListener("click", handler);
		return () => document.removeEventListener("click", handler);
	}, []);

	// Esc + клавиши зума + блокировка скролла (с компенсацией ширины скроллбара)
	useEffect(() => {
		if (!state) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close();
			if (e.key === "+" || e.key === "=") setScale((s) => Math.min(5, s + 0.25));
			if (e.key === "-") setScale((s) => Math.max(0.5, s - 0.25));
		};
		document.addEventListener("keydown", onKey);
		lockScroll();
		return () => {
			document.removeEventListener("keydown", onKey);
			unlockScroll();
		};
	}, [state, close]);

	// зум колесом
	useEffect(() => {
		if (!state) return;
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			const delta = e.deltaY < 0 ? 0.1 : -0.1;
			setScale((s) => Math.min(5, Math.max(0.5, s + delta)));
		};
		window.addEventListener("wheel", onWheel, { passive: false });
		return () => window.removeEventListener("wheel", onWheel);
	}, [state]);

	if (!state) return null;

	const onMouseDown = (e: React.MouseEvent) => {
		if (e.button !== 0) return;
		dragging.current = true;
		dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
	};

	const onMouseMove = (e: React.MouseEvent) => {
		if (!dragging.current) return;
		setOffset({
			x: e.clientX - dragStart.current.x,
			y: e.clientY - dragStart.current.y,
		});
	};

	const onMouseUp = () => {
		dragging.current = false;
	};

	return (
		<div
			className="lightbox"
			onClick={close}
			onMouseMove={onMouseMove}
			onMouseUp={onMouseUp}
			role="dialog"
			aria-modal="true"
			aria-label="Просмотр изображения"
		>
			<div className="lightbox__toolbar" onClick={(e) => e.stopPropagation()}>
				<button
					type="button"
					onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
					aria-label="Уменьшить"
				>
					−
				</button>
				<span>{Math.round(scale * 100)}%</span>
				<button
					type="button"
					onClick={() => setScale((s) => Math.min(5, s + 0.25))}
					aria-label="Увеличить"
				>
					+
				</button>
				<button type="button" onClick={close} aria-label="Закрыть">
					✕
				</button>
			</div>

			<div
				className="lightbox__stage"
				onMouseDown={onMouseDown}
				onClick={(e) => e.stopPropagation()}
			>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={state.src}
					alt={state.alt}
					className="lightbox__img"
					style={{
						transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
						cursor: dragging.current ? "grabbing" : "grab",
					}}
					draggable={false}
				/>
			</div>
		</div>
	);
}