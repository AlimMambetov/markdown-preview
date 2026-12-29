"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";

const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('theme');
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      localStorage.setItem('theme', t);
    }
    document.documentElement.dataset.theme = t;
  } catch(e) {}
})();
`;

export function ThemeScript() {
	const inserted = useRef(false);

	useServerInsertedHTML(() => {
		if (inserted.current) return null;
		inserted.current = true;
		return (
			<script
				id="theme-init"
				dangerouslySetInnerHTML={{ __html: themeScript }}
			/>
		);
	});

	return null;
}