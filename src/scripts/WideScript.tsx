"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { WIDE_MIN } from "@/config/site";

const wideScript = `
(function(){
  try {
    var w = localStorage.getItem('wide-mode') === 'true';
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