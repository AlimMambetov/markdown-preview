"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

const CLOSE_MS = 200;

export function ConfirmDialog({
	open,
	title,
	message,
	confirmLabel = "Подтвердить",
	cancelLabel = "Отмена",
	onConfirm,
	onCancel,
}: {
	open: boolean;
	title: string;
	message?: string;
	confirmLabel?: string;
	cancelLabel?: string;
	onConfirm: () => void;
	onCancel: () => void;
}) {
	const [closing, setClosing] = useState(false);
	const dialogRef = useRef<HTMLDivElement>(null);

	const close = (cb: () => void) => {
		if (closing) return;
		setClosing(true);
		setTimeout(() => {
			setClosing(false);
			cb();
		}, CLOSE_MS);
	};

	useEffect(() => {
		if (!open) return;
		lockScroll();
		return () => unlockScroll();
	}, [open]);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close(onCancel);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, closing]);

	if (!open || typeof document === "undefined") return null;

	return createPortal(
		<div
			className={`confirm-backdrop${closing ? " confirm-backdrop--closing" : ""}`}
			onClick={() => close(onCancel)}
		>
			<div
				ref={dialogRef}
				className={`confirm-dialog${closing ? " confirm-dialog--closing" : ""}`}
				onClick={(e) => e.stopPropagation()}
				role="dialog"
				aria-modal="true"
				aria-label={title}
			>
				<div className="confirm-dialog__header">
					<span className="confirm-dialog__title">{title}</span>
					<button
						type="button"
						className="confirm-dialog__close"
						onClick={() => close(onCancel)}
						aria-label="Закрыть"
					>
						<X size={16} />
					</button>
				</div>
				{message && <p className="confirm-dialog__message">{message}</p>}
				<div className="confirm-dialog__actions">
					<button
						type="button"
						className="confirm-dialog__btn"
						onClick={() => close(onCancel)}
					>
						{cancelLabel}
					</button>
					<button
						type="button"
						className="confirm-dialog__btn confirm-dialog__btn--danger"
						onClick={() => close(onConfirm)}
					>
						{confirmLabel}
					</button>
				</div>
			</div>
		</div>,
		document.body
	);
}