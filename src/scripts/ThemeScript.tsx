"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { SITE } from "@/config/site";

const themeScript = `
(function(){
  try {
    var def = '${SITE.defaults.theme}';
    var t = localStorage.getItem('theme');
    if (t !== 'light' && t !== 'dark') {
      if (def === 'light' || def === 'dark') {
        t = def;
      } else {
        t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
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