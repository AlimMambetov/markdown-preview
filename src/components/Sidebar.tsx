"use client";

import { useEffect, useRef, useState } from "react";
import { SidebarTree } from "./SidebarTree";
import { ThemeToggle } from "./ThemeToggle";
import { WideToggle } from "./WideToggle";
import { FavoritesSection } from "./FavoritesSection";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import { PINNED_MIN, WIDE_MIN } from "@/config/site";
import type { TreeNode } from "@/lib/tree";

export function Sidebar({
	tree,
	initialOpen,
}: {
	tree: TreeNode[];
	initialOpen?: boolean;
}) {
	const [open, setOpen] = useState(initialOpen ?? false);
	const [pinned, setPinned] = useState(false);
	const didInit = useRef(false);
	const touchStartX = useRef<number | null>(null);
	const touchStartY = useRef<number | null>(null);

	useEffect(() => {
		if (typeof window === "undefined") return;

		const update = () => {
			const w = window.innerWidth;
			const isPinned = w >= PINNED_MIN;
			setPinned(isPinned);

			if (!didInit.current) {
				didInit.current = true;
				if (isPinned && initialOpen === undefined) {
					setOpen(true);
				}
			}
		};

		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, [initialOpen]);

	useEffect(() => {
		if (typeof window === "undefined") return;
		if (pinned) return;
		if (open) {
			lockScroll();
			return () => unlockScroll();
		}
	}, [open, pinned]);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open]);

	useEffect(() => {
		const onToggle = () => setOpen((v) => !v);
		window.addEventListener("sidebar-toggle", onToggle);
		return () => window.removeEventListener("sidebar-toggle", onToggle);
	}, []);

	useEffect(() => {
		const root = document.documentElement;
		if (pinned && open) {
			root.dataset.sidebarPinned = "true";
		} else {
			delete root.dataset.sidebarPinned;
		}
		return () => {
			delete root.dataset.sidebarPinned;
		};
	}, [pinned, open]);

	useEffect(() => {
		if (pinned || !open) return;

		const onTouchStart = (e: TouchEvent) => {
			const t = e.touches[0];
			touchStartX.current = t.clientX;
			touchStartY.current = t.clientY;
		};

		const onTouchMove = (e: TouchEvent) => {
			if (touchStartX.current === null || touchStartY.current === null) return;
			const t = e.touches[0];
			const dx = t.clientX - touchStartX.current;
			const dy = t.clientY - touchStartY.current;

			if (dx < -60 && Math.abs(dx) > Math.abs(dy)) {
				setOpen(false);
				touchStartX.current = null;
				touchStartY.current = null;
			}
		};

		const onTouchEnd = () => {
			touchStartX.current = null;
			touchStartY.current = null;
		};

		document.addEventListener("touchstart", onTouchStart, { passive: true });
		document.addEventListener("touchmove", onTouchMove, { passive: true });
		document.addEventListener("touchend", onTouchEnd);

		return () => {
			document.removeEventListener("touchstart", onTouchStart);
			document.removeEventListener("touchmove", onTouchMove);
			document.removeEventListener("touchend", onTouchEnd);
		};
	}, [open, pinned]);

	const isDrawer = !pinned;

	const handleBodyClick = (e: React.MouseEvent) => {
		if (!isDrawer) return;
		const target = e.target as HTMLElement;
		if (target.closest("a")) {
			setOpen(false);
		}
	};

	return (
		<>
			{!open && (
				<button
					type="button"
					className="sidebar-toggle"
					onClick={() => setOpen(true)}
					aria-label="Показать меню"
					aria-expanded={false}
				>
					☰
				</button>
			)}

			<aside
				className={[
					"sidebar",
					open ? "sidebar--open" : "",
					pinned ? "sidebar--pinned" : "",
				]
					.filter(Boolean)
					.join(" ")}
				aria-hidden={!open && isDrawer}
			>
				<div className="sidebar__header">
					<div className="sidebar__header-left">
						<ThemeToggle />
						<WideToggle />
					</div>
					<span className="sidebar__title">Дерево</span>
					<div className="sidebar__header-right">
						<button
							type="button"
							className="sidebar__close"
							onClick={() => setOpen(false)}
							aria-label="Закрыть меню"
						>
							✕
						</button>
					</div>
				</div>
				<div className="sidebar__body" onClick={handleBodyClick}>
					<FavoritesSection />
					<SidebarTree nodes={tree} />
				</div>
			</aside>

			{isDrawer && open && (
				<div
					className="sidebar__overlay"
					onClick={() => setOpen(false)}
					aria-hidden="true"
				/>
			)}
		</>
	);
}