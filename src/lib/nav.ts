export type NavLink = {
	target: string;
	label: string;
};

/**
 * Парсит значение prev/next из frontmatter.
 * Поддерживает:
 *  - "book/second"
 *  - "[[book/second]]"
 *  - "[[book/second|Вторая глава]]"
 */
export function parseNavLink(raw: unknown): NavLink | undefined {
	if (typeof raw !== "string") return undefined;
	const s = raw.trim();
	if (!s) return undefined;

	const wiki = s.match(/^\[\[([^\]]+)\]\]$/);
	if (wiki) {
		const inner = wiki[1];
		const [targetPart, ...aliasParts] = inner.split("|");
		const target = targetPart.trim().replace(/\.md$/, "");
		const label =
			aliasParts.length > 0 && aliasParts.join("|").trim()
				? aliasParts.join("|").trim()
				: target;
		return { target, label };
	}

	const target = s.replace(/\.md$/, "");
	return { target, label: target };
}