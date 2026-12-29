import fs from "fs";
import matter from "gray-matter";
import { formatDateTime } from "./date";

export function readFrontmatter(fullPath: string): Record<string, any> {
	try {
		const raw = fs.readFileSync(fullPath, "utf8");
		return matter(raw).data ?? {};
	} catch {
		return {};
	}
}

export function parseAuthors(raw: unknown): string[] {
	if (typeof raw === "string") {
		const s = raw.trim();
		if (!s) return [];
		return s
			.split(",")
			.map((a) => a.trim())
			.filter(Boolean);
	}
	if (Array.isArray(raw)) {
		return raw.map((a) => String(a).trim()).filter(Boolean);
	}
	return [];
}

export function parseTags(raw: unknown): string[] {
	if (Array.isArray(raw)) {
		return raw.map((t) => String(t).trim()).filter(Boolean);
	}
	if (typeof raw === "string") {
		return raw
			.split(",")
			.map((t) => t.trim())
			.filter(Boolean);
	}
	return [];
}

export function parseUpdated(
	data: Record<string, any>,
	fullPath: string
): string | undefined {
	const raw = data.updated;
	if (raw === undefined) return undefined;
	if (raw === true) {
		try {
			const st = fs.statSync(fullPath);
			return formatDateTime(st.mtime);
		} catch {
			return undefined;
		}
	}
	if (raw === false) return undefined;
	return formatDateTime(raw);
}