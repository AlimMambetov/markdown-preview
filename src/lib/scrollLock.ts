let lockCount = 0;
let originalBodyOverflow = "";
let originalHtmlOverflow = "";
let originalBodyPaddingRight = "";
let originalBodyPosition = "";
let originalBodyTop = "";
let originalBodyWidth = "";
let savedScrollY = 0;

function getScrollbarWidth(): number {
	if (typeof window === "undefined") return 0;
	return window.innerWidth - document.documentElement.clientWidth;
}

export function lockScroll() {
	if (typeof document === "undefined") return;
	if (lockCount === 0) {
		const body = document.body;
		const html = document.documentElement;

		savedScrollY = window.scrollY || window.pageYOffset || 0;

		originalBodyOverflow = body.style.overflow;
		originalHtmlOverflow = html.style.overflow;
		originalBodyPaddingRight = body.style.paddingRight;
		originalBodyPosition = body.style.position;
		originalBodyTop = body.style.top;
		originalBodyWidth = body.style.width;

		const scrollbarWidth = getScrollbarWidth();
		if (scrollbarWidth > 0) {
			body.style.paddingRight = `${scrollbarWidth}px`;
		}

		body.style.position = "fixed";
		body.style.top = `-${savedScrollY}px`;
		body.style.width = "100%";
		body.style.overflow = "hidden";
		html.style.overflow = "hidden";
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

		body.style.position = originalBodyPosition;
		body.style.top = originalBodyTop;
		body.style.width = originalBodyWidth;
		body.style.overflow = originalBodyOverflow;
		body.style.paddingRight = originalBodyPaddingRight;
		html.style.overflow = originalHtmlOverflow;

		window.scrollTo(0, savedScrollY);
	}
}