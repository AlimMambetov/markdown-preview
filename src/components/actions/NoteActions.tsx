"use client";

import { useState } from "react";
import {
	Share2,
	Link as LinkIcon,
	FileDown,
	Ellipsis,
	X,
} from "lucide-react";
import { FavButton } from "@/components/favorites";

type Action = {
	key: string;
	label: string;
	icon: React.ComponentType<{ size?: number }>;
	onClick: () => void;
};

export function NoteActions({
	slug,
	title,
}: {
	slug: string;
	title: string;
}) {
	const [sheetOpen, setSheetOpen] = useState(false);
	const [toast, setToast] = useState<string | null>(null);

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
		{ key: "pdf", label: "Скачать PDF", icon: FileDown, onClick: downloadPdf },
	];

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
				onClick={() => setSheetOpen(true)}
				aria-label="Действия с заметкой"
				title="Действия"
			>
				<Ellipsis size={18} />
			</button>

			{sheetOpen && (
				<div
					className="note-actions__sheet-backdrop"
					onClick={() => setSheetOpen(false)}
				>
					<div
						className="note-actions__sheet"
						onClick={(e) => e.stopPropagation()}
						role="dialog"
						aria-modal="true"
						aria-label="Действия с заметкой"
					>
						<div className="note-actions__sheet-header">
							<span>Действия</span>
							<button
								type="button"
								className="note-actions__sheet-close"
								onClick={() => setSheetOpen(false)}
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
												setSheetOpen(false);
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
				</div>
			)}

			{toast && (
				<div className="toast" role="status" aria-live="polite">
					{toast}
				</div>
			)}
		</>
	);
}