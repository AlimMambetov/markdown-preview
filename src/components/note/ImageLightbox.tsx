"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

type State = {
	src: string;
	alt: string;
} | null;

const MIN_SCALE = 0.5;
const MAX_SCALE = 5;
const CLOSE_MS = 200;

export function ImageLightbox() {
	const [state, setState] = useState<State>(null);
	const [closing, setClosing] = useState(false);
	const [scale, setScale] = useState(1);
	const [offset, setOffset] = useState({ x: 0, y: 0 });
	const dragging = useRef(false);
	const dragStart = useRef({ x: 0, y: 0 });
	const pinchStartDist = useRef<number | null>(null);
	const pinchStartScale = useRef(1);
	const imgRef = useRef<HTMLImageElement>(null);

	const close = useCallback(() => {
		if (closing) return;
		setClosing(true);
		setTimeout(() => {
			setState(null);
			setClosing(false);
			setScale(1);
			setOffset({ x: 0, y: 0 });
		}, CLOSE_MS);
	}, [closing]);

	// клик по картинкам внутри контента
	useEffect(() => {
		const handler = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			if (target.tagName !== "IMG") return;
			const img = target as HTMLImageElement;
			if (img.closest(".lightbox")) return;
			e.preventDefault();
			setState({ src: img.src, alt: img.alt });
			setClosing(false);
			setScale(1);
			setOffset({ x: 0, y: 0 });
		};
		document.addEventListener("click", handler);
		return () => document.removeEventListener("click", handler);
	}, []);

	// Esc + клавиши зума + блокировка скролла
	useEffect(() => {
		if (!state) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close();
			if (e.key === "+" || e.key === "=")
				setScale((s) => Math.min(MAX_SCALE, s + 0.25));
			if (e.key === "-")
				setScale((s) => Math.max(MIN_SCALE, s - 0.25));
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
			setScale((s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s + delta)));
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

	const onTouchStart = (e: React.TouchEvent) => {
		if (e.touches.length === 1) {
			const t = e.touches[0];
			dragging.current = true;
			dragStart.current = {
				x: t.clientX - offset.x,
				y: t.clientY - offset.y,
			};
		} else if (e.touches.length === 2) {
			dragging.current = false;
			const [a, b] = [e.touches[0], e.touches[1]];
			pinchStartDist.current = Math.hypot(
				a.clientX - b.clientX,
				a.clientY - b.clientY
			);
			pinchStartScale.current = scale;
		}
	};

	const onTouchMove = (e: React.TouchEvent) => {
		if (e.touches.length === 1 && dragging.current) {
			const t = e.touches[0];
			setOffset({
				x: t.clientX - dragStart.current.x,
				y: t.clientY - dragStart.current.y,
			});
		} else if (e.touches.length === 2 && pinchStartDist.current !== null) {
			e.preventDefault();
			const [a, b] = [e.touches[0], e.touches[1]];
			const dist = Math.hypot(
				a.clientX - b.clientX,
				a.clientY - b.clientY
			);
			const ratio = dist / pinchStartDist.current;
			setScale(
				Math.min(MAX_SCALE, Math.max(MIN_SCALE, pinchStartScale.current * ratio))
			);
		}
	};

	const onTouchEnd = (e: React.TouchEvent) => {
		if (e.touches.length === 0) {
			dragging.current = false;
			pinchStartDist.current = null;
		} else if (e.touches.length === 1) {
			const t = e.touches[0];
			dragging.current = true;
			dragStart.current = {
				x: t.clientX - offset.x,
				y: t.clientY - offset.y,
			};
			pinchStartDist.current = null;
		}
	};

	return (
		<div
			className={`lightbox${closing ? " lightbox--closing" : ""}`}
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
					onClick={() => setScale((s) => Math.max(MIN_SCALE, s - 0.25))}
					aria-label="Уменьшить"
				>
					−
				</button>
				<span>{Math.round(scale * 100)}%</span>
				<button
					type="button"
					onClick={() => setScale((s) => Math.min(MAX_SCALE, s + 0.25))}
					aria-label="Увеличить"
				>
					+
				</button>
				<button type="button" onClick={close} aria-label="Закрыть">
					<X size={16} />
				</button>
			</div>

			<div
				className="lightbox__stage"
				onMouseDown={onMouseDown}
				onClick={(e) => e.stopPropagation()}
				onTouchStart={onTouchStart}
				onTouchMove={onTouchMove}
				onTouchEnd={onTouchEnd}
			>
				<div className="lightbox__img-wrap">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						ref={imgRef}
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
		</div>
	);
}