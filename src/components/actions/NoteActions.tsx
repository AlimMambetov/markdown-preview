"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
	Share2,
	Link as LinkIcon,
	FileDown,
	Settings2,
	X,
	Copy,
} from "lucide-react";
import { FavButton } from "@/components/favorites";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

type Action = {
	key: string;
	label: string;
	icon: React.ComponentType<{ size?: number }>;
	onClick: () => void;
};

const CLOSE_MS = 200;
const SWIPE_CLOSE_PX = 60;
const TAP_SLOP_PX = 10;

export function NoteActions({
	slug,
	title,
}: {
	slug: string;
	title: string;
}) {
	const [sheetOpen, setSheetOpen] = useState(false);
	const [closing, setClosing] = useState(false);
	const [toast, setToast] = useState<string | null>(null);

	const touchStartY = useRef<number | null>(null);
	const touchDeltaY = useRef(0);
	const touchMoved = useRef(false);
	const touchActive = useRef(false);
	const sheetRef = useRef<HTMLDivElement>(null);
	const backdropPressRef = useRef(false);

	const openSheet = () => {
		setClosing(false);
		setSheetOpen(true);
	};

	const closeSheet = () => {
		if (!sheetOpen || closing) return;
		setClosing(true);
		setTimeout(() => {
			setSheetOpen(false);
			setClosing(false);
			if (sheetRef.current) {
				sheetRef.current.style.removeProperty("--sheet-start-y");
				sheetRef.current.style.transform = "";
			}
		}, CLOSE_MS);
	};

	useEffect(() => {
		if (!sheetOpen || closing) return;
		lockScroll();
		return () => unlockScroll();
	}, [sheetOpen, closing]);

	useEffect(() => {
		if (!sheetOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") closeSheet();
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sheetOpen, closing]);

	const onTouchStart = (e: React.TouchEvent) => {
		touchActive.current = true;
		touchStartY.current = e.touches[0].clientY;
		touchDeltaY.current = 0;
		touchMoved.current = false;
	};

	const onTouchMove = (e: React.TouchEvent) => {
		if (!touchActive.current || touchStartY.current === null) return;
		const dy = e.touches[0].clientY - touchStartY.current;
		if (!touchMoved.current && Math.abs(dy) > TAP_SLOP_PX) {
			touchMoved.current = true;
			if (sheetRef.current) {
				sheetRef.current.style.animation = "none";
				sheetRef.current.style.transition = "none";
			}
		}
		if (!touchMoved.current) return;
		if (dy < 0) return;
		touchDeltaY.current = dy;
		if (sheetRef.current) {
			sheetRef.current.style.transform = `translateY(${dy}px)`;
		}
	};

	const onTouchEnd = () => {
		if (!touchActive.current) return;
		touchActive.current = false;

		const moved = touchMoved.current;
		const dy = touchDeltaY.current;

		touchStartY.current = null;
		touchDeltaY.current = 0;
		touchMoved.current = false;

		const el = sheetRef.current;
		if (!el) return;

		if (!moved) {
			return;
		}

		if (dy > SWIPE_CLOSE_PX) {
			el.style.setProperty("--sheet-start-y", `${dy}px`);
			el.style.animation = "";
			el.style.transition = "";
			el.style.transform = "";
			closeSheet();
		} else {
			el.style.transition = "transform 0.2s ease";
			el.style.transform = "translateY(0)";
			window.setTimeout(() => {
				if (!sheetRef.current) return;
				sheetRef.current.style.transition = "";
				sheetRef.current.style.animation = "";
				sheetRef.current.style.transform = "";
			}, 200);
		}
	};

	const onBackdropTouchStart = () => {
		backdropPressRef.current = true;
	};

	const onBackdropTouchEnd = () => {
		backdropPressRef.current = false;
	};

	const onBackdropClick = () => {
		if (backdropPressRef.current) {
			backdropPressRef.current = false;
			return;
		}
		closeSheet();
	};

	const showToast = (msg: string) => {
		setToast(msg);
		setTimeout(() => setToast(null), 2000);
	};

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			showToast("Ссылка скопирована");
		} catch {
			showToast("Не удалось скопировать");
		}
	};

	const copyMarkdown = async () => {
		try {
			const pw = sessionStorage.getItem(`pw:${slug}`) ?? "";
			const res = await fetch(
				`/api/note-raw?slug=${encodeURIComponent(slug)}${pw ? `&password=${encodeURIComponent(pw)}` : ""}`
			);
			if (!res.ok) {
				showToast("Не удалось получить Markdown");
				return;
			}
			const json = await res.json();
			if (!json.ok) {
				showToast("Не удалось получить Markdown");
				return;
			}
			await navigator.clipboard.writeText(json.content);
			showToast("Markdown скопирован");
		} catch {
			showToast("Не удалось скопировать");
		}
	};

	const share = async () => {
		if (typeof navigator !== "undefined" && navigator.share) {
			try {
				await navigator.share({ title, url: window.location.href });
				return;
			} catch {
				return;
			}
		}
		await copyLink();
	};

	const downloadPdf = () => {
		window.print();
	};

	const actions: Action[] = [
		{ key: "share", label: "Поделиться", icon: Share2, onClick: share },
		{ key: "copy-link", label: "Копировать ссылку", icon: LinkIcon, onClick: copyLink },
		{ key: "copy-md", label: "Скопировать Markdown", icon: Copy, onClick: copyMarkdown },
		{ key: "pdf", label: "Скачать PDF", icon: FileDown, onClick: downloadPdf },
	];

	const sheet =
		sheetOpen && typeof document !== "undefined"
			? createPortal(
				<div
					className={`note-actions__sheet-backdrop${closing ? " note-actions__sheet-backdrop--closing" : ""}`}
					onClick={onBackdropClick}
					onTouchStart={onBackdropTouchStart}
					onTouchEnd={onBackdropTouchEnd}
				>
					<div
						ref={sheetRef}
						className={`note-actions__sheet${closing ? " note-actions__sheet--closing" : ""}`}
						onClick={(e) => e.stopPropagation()}
						onTouchStart={onTouchStart}
						onTouchMove={onTouchMove}
						onTouchEnd={onTouchEnd}
						role="dialog"
						aria-modal="true"
						aria-label="Действия с заметкой"
					>
						<div className="note-actions__sheet-header">
							<span>Действия</span>
							<button
								type="button"
								className="note-actions__sheet-close"
								onClick={closeSheet}
								aria-label="Закрыть"
							>
								<X size={18} />
							</button>
						</div>
						<ul className="note-actions__sheet-list">
							<li>
								<FavButton slug={slug} variant="sheet" />
							</li>
							{actions.map((a) => {
								const Icon = a.icon;
								return (
									<li key={a.key}>
										<button
											type="button"
											className="note-actions__sheet-item"
											onClick={() => {
												closeSheet();
												a.onClick();
											}}
										>
											<Icon size={18} />
											{a.label}
										</button>
									</li>
								);
							})}
						</ul>
					</div>
				</div>,
				document.body
			)
			: null;

	return (
		<>
			<div
				className="note-actions note-actions--desktop"
				role="toolbar"
				aria-label="Действия с заметкой"
			>
				<FavButton slug={slug} variant="icon" />
				{actions.map((a) => {
					const Icon = a.icon;
					return (
						<button
							key={a.key}
							type="button"
							className="note-actions__btn"
							onClick={a.onClick}
							title={a.label}
							aria-label={a.label}
						>
							<Icon size={16} />
						</button>
					);
				})}
			</div>

			<button
				type="button"
				className="note-actions__more"
				onClick={openSheet}
				aria-label="Действия с заметкой"
				title="Действия"
			>
				<Settings2 size={18} />
			</button>

			{sheet}

			{toast && (
				<div className="toast" role="status" aria-live="polite">
					{toast}
				</div>
			)}
		</>
	);
}