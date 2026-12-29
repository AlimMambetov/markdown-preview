function toBase64Url(s: string): string {
	if (typeof Buffer !== "undefined") {
		return Buffer.from(s, "utf8")
			.toString("base64")
			.replace(/\+/g, "-")
			.replace(/\//g, "_")
			.replace(/=+$/, "");
	}
	return btoa(unescape(encodeURIComponent(s)))
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
	if (typeof Buffer !== "undefined") {
		const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
		return Buffer.from(b64, "base64").toString("utf8");
	}
	const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
	return decodeURIComponent(escape(atob(b64)));
}

export function proxifyGithubRelease(url: string): string {
	try {
		const u = new URL(url);
		if (
			u.protocol === "https:" &&
			u.hostname === "github.com" &&
			u.pathname.includes("/releases/download/")
		) {
			return `/api/release-proxy/${toBase64Url(url)}`;
		}
	} catch {
		// ignore
	}
	return url;
}

export function decodeProxiedUrl(token: string): string | null {
	try {
		return fromBase64Url(token);
	} catch {
		return null;
	}
}