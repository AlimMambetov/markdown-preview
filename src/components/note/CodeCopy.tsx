"use client";

import { useEffect } from "react";

const COPY_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
const CHECK_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;

export function CodeCopy() {
	useEffect(() => {
		const containers = document.querySelectorAll<HTMLElement>(".note__content");
		const cleanups: (() => void)[] = [];

		containers.forEach((container) => {
			const pres = container.querySelectorAll<HTMLPreElement>("pre");

			pres.forEach((pre) => {
				if (pre.querySelector(".code-copy")) return;

				const btn = document.createElement("button");
				btn.type = "button";
				btn.className = "code-copy";
				btn.setAttribute("aria-label", "Скопировать код");
				btn.title = "Скопировать";
				btn.innerHTML = COPY_ICON;

				const onClick = async () => {
					const code = pre.querySelector("code");
					const text = code ? code.innerText : pre.innerText;
					try {
						await navigator.clipboard.writeText(text);
						btn.innerHTML = CHECK_ICON;
						btn.classList.add("code-copy--copied");
						setTimeout(() => {
							btn.innerHTML = COPY_ICON;
							btn.classList.remove("code-copy--copied");
						}, 1500);
					} catch {
						// ignore
					}
				};

				btn.addEventListener("click", onClick);
				pre.appendChild(btn);

				cleanups.push(() => {
					btn.removeEventListener("click", onClick);
					btn.remove();
				});
			});
		});

		return () => {
			cleanups.forEach((fn) => fn());
		};
	}, []);

	return null;
}