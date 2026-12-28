import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { parseNavLink, type NavLink } from "./nav";
import { formatDateOnly, formatDateTime, formatTimeOnly } from "./date";
import { resolveCover, type CoverSet } from "./cover";
import { memoize } from "./cache";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type NoteMeta = {
	slug: string;
	title: string;
	description?: string;
	authors: string[];
	cover?: CoverSet;
	tags: string[];
	date?: string;
	time?: string;
	updated?: string;
	order?: number;
	pinned?: boolean;
	color?: string;
	expires?: string;
	password?: string;
	locked?: boolean;
	visible?: boolean;
	collection?: string;
	backlinks?: boolean;
	prev?: NavLink;
	next?: NavLink;
};

export type Note = {
	meta: NoteMeta;
	content: string;
};

function parseUpdated(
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

function parseAuthors(raw: unknown): string[] {
	if (typeof raw === "string") {
		const s = raw.trim();
		if (!s) return [];
		return s.split(",").map((a) => a.trim()).filter(Boolean);
	}
	if (Array.isArray(raw)) {
		return raw.map((a) => String(a).trim()).filter(Boolean);
	}
	return [];
}

function parseTags(raw: unknown): string[] {
	if (Array.isArray(raw)) {
		return raw.map((t) => String(t).trim()).filter(Boolean);
	}
	if (typeof raw === "string") {
		return raw.split(",").map((t) => t.trim()).filter(Boolean);
	}
	return [];
}

function resolveCollection(
	slug: string,
	own: string | undefined
): string | undefined {
	if (own !== undefined) return own;

	const base = path.basename(slug);
	if (base === "index") return undefined;

	const parts = slug.split("/").filter(Boolean);
	for (let i = parts.length - 2; i >= 0; i--) {
		const ancestor = parts.slice(0, i + 1).join("/");
		const indexPath = path.resolve(CONTENT_DIR, ancestor, "index.md");
		if (!indexPath.startsWith(CONTENT_DIR + path.sep)) continue;
		if (!fs.existsSync(indexPath)) continue;
		try {
			const raw = fs.readFileSync(indexPath, "utf8");
			const { data } = matter(raw);
			if (typeof data.collection === "string" && data.collection.trim()) {
				return data.collection;
			}
		} catch {
			// ignore
		}
	}
	return undefined;
}

function parseNoteMeta(
	slug: string,
	data: Record<string, any>,
	fullPath: string
): NoteMeta {
	const password = typeof data.password === "string" ? data.password : undefined;

	return {
		slug,
		title: data.title ?? path.basename(slug),
		description:
			typeof data.description === "string" ? data.description : undefined,
		authors: parseAuthors(data.author),
		cover: resolveCover(data.cover, slug, password),
		tags: parseTags(data.tags),
		date: formatDateOnly(data.date),
		time: formatTimeOnly(data.time),
		updated: parseUpdated(data, fullPath),
		order: typeof data.order === "number" ? data.order : undefined,
		pinned: data.pinned === true,
		color: typeof data.color === "string" ? data.color : undefined,
		expires: formatDateOnly(data.expires),
		password,
		locked: data.locked === true,
		visible: data.visible !== false,
		collection: resolveCollection(
			slug,
			typeof data.collection === "string" ? data.collection : undefined
		),
		backlinks: data.backlinks === true,
		prev: parseNavLink(data.prev),
		next: parseNavLink(data.next),
	};
}

export const getAllNotes = memoize<NoteMeta[]>(() => {
	const notes: NoteMeta[] = [];

	function walk(dir: string) {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			if (entry.name.startsWith(".")) continue;

			const full = path.join(dir, entry.name);

			if (entry.isDirectory()) {
				walk(full);
			} else if (entry.name.endsWith(".md")) {
				const raw = fs.readFileSync(full, "utf8");
				const { data } = matter(raw);

				const slug = path
					.relative(CONTENT_DIR, full)
					.replace(/\.md$/, "")
					.split(path.sep)
					.join("/");

				notes.push(parseNoteMeta(slug, data, full));
			}
		}
	}

	if (fs.existsSync(CONTENT_DIR)) {
		walk(CONTENT_DIR);
	}

	return notes;
});

export function getNote(slug: string): Note | null {
	const full = path.resolve(CONTENT_DIR, slug + ".md");
	if (!full.startsWith(CONTENT_DIR + path.sep)) return null;
	if (!fs.existsSync(full)) return null;

	const raw = fs.readFileSync(full, "utf8");
	const { data, content } = matter(raw);

	return {
		meta: parseNoteMeta(slug, data, full),
		content,
	};
}