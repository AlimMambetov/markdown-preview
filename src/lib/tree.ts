import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { formatDateOnly, formatDateTime, formatTimeOnly } from "./date";
import { resolveCover, type CoverSet } from "./cover";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type AccessFlags = {
	visible: boolean;
	locked: boolean;
	password?: string;
	collection?: string;
	isCollectionRoot?: boolean;
	ownVisible?: boolean;
	ownLocked?: boolean;
	ownPassword?: string;
	isUnderscore?: boolean;
};

export type FileNode = AccessFlags & {
	type: "file";
	name: string;
	slug: string;
	title: string;
	description?: string;
	authors: string[];
	tags: string[];
	date?: string;
	time?: string;
	updated?: string;
	expires?: string;
	order?: number;
	pinned?: boolean;
	color?: string;
	cover?: CoverSet;
	collection?: string;
	backlinks?: boolean;
};

export type DirNode = Omit<AccessFlags, "password" | "ownPassword"> & {
	type: "dir";
	name: string;
	slug: string;
	title: string;
	description?: string;
	authors: string[];
	tags: string[];
	date?: string;
	time?: string;
	updated?: string;
	children: TreeNode[];
	hasIndex: boolean;
	order?: number;
	pinned?: boolean;
	color?: string;
	cover?: CoverSet;
	collection?: string;
	backlinks?: boolean;
};

export type TreeNode = FileNode | DirNode;

function inheritFlagsForDir(
	parent: AccessFlags,
	own: {
		visible?: boolean;
		locked?: boolean;
		isUnderscore?: boolean;
		collection?: string;
	}
): Omit<AccessFlags, "password" | "ownPassword"> {
	const visible =
		own.visible !== undefined
			? own.visible
			: own.isUnderscore
				? false
				: parent.visible;

	const locked = parent.locked || own.locked === true;

	const collection =
		own.collection !== undefined ? own.collection : parent.collection;
	const isCollectionRoot = own.collection !== undefined;

	return {
		visible,
		locked,
		collection,
		isCollectionRoot,
		ownVisible: own.visible,
		ownLocked: own.locked,
		isUnderscore: own.isUnderscore,
	};
}

function inheritFlagsForFile(
	parent: AccessFlags,
	own: {
		visible?: boolean;
		locked?: boolean;
		password?: string;
		isUnderscore?: boolean;
		collection?: string;
	},
	isIndex: boolean
): AccessFlags {
	const visible =
		own.visible !== undefined
			? own.visible
			: own.isUnderscore
				? false
				: parent.visible;

	const locked = parent.locked || own.locked === true;

	const collection =
		own.collection !== undefined
			? own.collection
			: isIndex
				? undefined
				: parent.collection;

	return {
		visible,
		locked,
		password: own.password,
		collection,
		ownVisible: own.visible,
		ownLocked: own.locked,
		ownPassword: own.password,
		isUnderscore: own.isUnderscore,
	};
}

function readFrontmatter(fullPath: string): Record<string, any> {
	try {
		const raw = fs.readFileSync(fullPath, "utf8");
		return matter(raw).data ?? {};
	} catch {
		return {};
	}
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

const DEFAULT_FLAGS: AccessFlags = {
	visible: true,
	locked: false,
};

function walk(
	dir: string,
	relDir: string,
	parentFlags: AccessFlags
): TreeNode[] {
	const entries = fs.readdirSync(dir, { withFileTypes: true });
	const result: TreeNode[] = [];

	for (const entry of entries) {
		if (entry.name.startsWith(".")) continue;

		const full = path.join(dir, entry.name);
		const rel = relDir ? `${relDir}/${entry.name}` : entry.name;

		if (entry.isDirectory()) {
			const indexPath = path.join(full, "index.md");
			const hasIndexFile = fs.existsSync(indexPath);
			const indexData = hasIndexFile ? readFrontmatter(indexPath) : {};

			const flags = inheritFlagsForDir(parentFlags, {
				visible: indexData.visible,
				locked: indexData.locked,
				isUnderscore: entry.name.startsWith("_"),
				collection:
					typeof indexData.collection === "string"
						? indexData.collection
						: undefined,
			});

			const children = walk(full, rel, {
				...parentFlags,
				visible: flags.visible,
				locked: flags.locked,
				password: undefined,
				collection: flags.collection,
			});

			const indexFile = children.find(
				(c) => c.type === "file" && c.name === "index.md"
			);

			const dirTitle =
				typeof indexData.title === "string" && indexData.title.trim()
					? indexData.title
					: entry.name;

			result.push({
				type: "dir",
				name: entry.name,
				slug: rel,
				title: dirTitle,
				description:
					typeof indexData.description === "string"
						? indexData.description
						: undefined,
				authors: parseAuthors(indexData.author),
				tags: parseTags(indexData.tags),
				date: formatDateOnly(indexData.date),
				time: formatTimeOnly(indexData.time),
				updated: hasIndexFile ? parseUpdated(indexData, indexPath) : undefined,
				children,
				hasIndex: !!indexFile,
				order: typeof indexData.order === "number" ? indexData.order : undefined,
				pinned: indexData.pinned === true,
				color: typeof indexData.color === "string" ? indexData.color : undefined,
				cover: resolveCover(indexData.cover, rel),
				backlinks: indexData.backlinks === true,
				...flags,
			});
		} else if (entry.name.endsWith(".md")) {
			const slug = rel.replace(/\.md$/, "");
			const data = readFrontmatter(full);

			const flags = inheritFlagsForFile(
				parentFlags,
				{
					visible: data.visible,
					locked: data.locked,
					password: data.password,
					isUnderscore: entry.name.startsWith("_"),
					collection:
						typeof data.collection === "string" ? data.collection : undefined,
				},
				entry.name === "index.md"
			);

			result.push({
				type: "file",
				name: entry.name,
				slug,
				title: data.title ?? path.basename(slug),
				description:
					typeof data.description === "string" ? data.description : undefined,
				authors: parseAuthors(data.author),
				tags: parseTags(data.tags),
				date: formatDateOnly(data.date),
				time: formatTimeOnly(data.time),
				updated: parseUpdated(data, full),
				expires: formatDateOnly(data.expires),
				order: typeof data.order === "number" ? data.order : undefined,
				pinned: data.pinned === true,
				color: typeof data.color === "string" ? data.color : undefined,
				cover: resolveCover(
					data.cover,
					slug,
					typeof data.password === "string" ? data.password : undefined
				),
				backlinks: data.backlinks === true,
				...flags,
			});
		}
	}

	result.sort((a, b) => {
		if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
		if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
		if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
		if (a.order !== undefined) return -1;
		if (b.order !== undefined) return 1;
		return a.name.localeCompare(b.name, "ru");
	});

	return result;
}

export function getTree(): TreeNode[] {
	if (!fs.existsSync(CONTENT_DIR)) return [];
	return walk(CONTENT_DIR, "", DEFAULT_FLAGS);
}

export function findNode(slug: string): TreeNode | null {
	if (!slug) return null;
	const parts = slug.split("/").filter(Boolean);
	let current = getTree();

	for (let i = 0; i < parts.length; i++) {
		const target = parts.slice(0, i + 1).join("/");
		const node = current.find((n) => n.slug === target);
		if (!node) return null;
		if (i === parts.length - 1) return node;
		if (node.type !== "dir") return null;
		current = node.children;
	}
	return null;
}

export function getBreadcrumbs(
	slug: string
): { label: string; href: string }[] {
	const crumbs: { label: string; href: string }[] = [
		{ label: "Главная", href: "/" },
	];
	if (!slug) return crumbs;

	const parts = slug.split("/").filter(Boolean);
	let acc = "";

	for (const part of parts) {
		acc = acc ? `${acc}/${part}` : part;
		const node = findNode(acc);
		const label = node && "title" in node && node.title ? node.title : part;
		crumbs.push({ label, href: `/${acc}` });
	}

	return crumbs;
}

export function isVisibleInList(node: TreeNode): boolean {
	if (node.locked) return false;
	if (!node.visible) return false;
	if (node.isUnderscore) return false;
	return true;
}

export function isVisibleInChildren(node: TreeNode): boolean {
	if (node.locked) return false;
	if (node.ownVisible === false) return false;
	if (node.isUnderscore) return false;
	return true;
}

export function filterVisibleTree(nodes: TreeNode[]): TreeNode[] {
	const result: TreeNode[] = [];

	for (const n of nodes) {
		if (!isVisibleInList(n)) continue;
		if (n.type === "dir") {
			const children = filterVisibleChildren(n.children);
			result.push({ ...n, children });
		} else {
			result.push(n);
		}
	}

	return result;
}

function filterVisibleChildren(nodes: TreeNode[]): TreeNode[] {
	const result: TreeNode[] = [];

	for (const n of nodes) {
		if (!isVisibleInChildren(n)) continue;
		if (n.type === "dir") {
			result.push({ ...n, children: filterVisibleChildren(n.children) });
		} else {
			result.push(n);
		}
	}

	return result;
}