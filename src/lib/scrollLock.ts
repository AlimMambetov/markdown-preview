let lockCount = 0;
let originalBodyOverflow = "";
let originalHtmlOverflow = "";
let originalBodyTouchAction = "";

export function lockScroll() {
	if (typeof document === "undefined") return;
	if (lockCount === 0) {
		const body = document.body;
		const html = document.documentElement;

		originalBodyOverflow = body.style.overflow;
		originalHtmlOverflow = html.style.overflow;
		originalBodyTouchAction = body.style.touchAction;

		body.style.overflow = "hidden";
		html.style.overflow = "hidden";
		body.style.touchAction = "none";
	}
	lockCount++;
}

export function unlockScroll() {
	if (typeof document === "undefined") return;
	if (lockCount <= 0) return;
	lockCount--;
	if (lockCount === 0) {
		const body = document.body;
		const html = document.documentElement;

		body.style.overflow = originalBodyOverflow;
		html.style.overflow = originalHtmlOverflow;
		body.style.touchAction = originalBodyTouchAction;
	}
}