"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { SITE, WIDE_MIN } from "@/config/site";

const wideScript = `
(function(){
  try {
    var def = ${SITE.defaults.wide ? "true" : "false"};
    var stored = localStorage.getItem('wide-mode');
    var w = stored === null ? def : stored === 'true';
    var ok = window.innerWidth >= ${WIDE_MIN};
    document.documentElement.dataset.wide = (w && ok) ? 'true' : 'false';
  } catch(e) {}
})();
`;

export function WideScript() {
	const inserted = useRef(false);

	useServerInsertedHTML(() => {
		if (inserted.current) return null;
		inserted.current = true;
		return (
			<script
				id="wide-init"
				dangerouslySetInnerHTML={{ __html: wideScript }}
			/>
		);
	});

	return null;
}