import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type AccessFlags = {
	visible: boolean;
	locked: boolean;
	code?: string;
	ownVisible?: boolean;
	ownLocked?: boolean;
	ownCode?: string;
	isUnderscore?: boolean;
};

export type FileNode = AccessFlags & {
	type: "file";
	name: string;
	slug: string;
	title: string;
	tags: string[];
};

export type DirNode = Omit<AccessFlags, "code" | "ownCode"> & {
	type: "dir";
	name: string;
	slug: string;
	title: string;
	children: TreeNode[];
	hasIndex: boolean;
};

export type TreeNode = FileNode | DirNode;

function inheritFlagsForDir(
	parent: AccessFlags,
	own: { visible?: boolean; locked?: boolean; isUnderscore?: boolean }
): Omit<AccessFlags, "code" | "ownCode"> {
	const visible =
		own.visible !== undefined
			? own.visible
			: own.isUnderscore
				? false
				: parent.visible;

	const locked = parent.locked || own.locked === true;

	return {
		visible,
		locked,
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
		code?: string;
		isUnderscore?: boolean;
	}
): AccessFlags {
	const visible =
		own.visible !== undefined
			? own.visible
			: own.isUnderscore
				? false
				: parent.visible;

	const locked = parent.locked || own.locked === true;

	return {
		visible,
		locked,
		code: own.code,
		ownVisible: own.visible,
		ownLocked: own.locked,
		ownCode: own.code,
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
			const indexData = fs.existsSync(indexPath)
				? readFrontmatter(indexPath)
				: {};

			const flags = inheritFlagsForDir(parentFlags, {
				visible: indexData.visible,
				locked: indexData.locked,
				isUnderscore: entry.name.startsWith("_"),
			});

			const children = walk(full, rel, {
				...parentFlags,
				visible: flags.visible,
				locked: flags.locked,
				code: undefined,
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
				children,
				hasIndex: !!indexFile,
				...flags,
			});
		} else if (entry.name.endsWith(".md")) {
			const slug = rel.replace(/\.md$/, "");
			const data = readFrontmatter(full);

			const flags = inheritFlagsForFile(parentFlags, {
				visible: data.visible,
				locked: data.locked,
				code: data.code,
				isUnderscore: entry.name.startsWith("_"),
			});

			result.push({
				type: "file",
				name: entry.name,
				slug,
				title: data.title ?? path.basename(slug),
				tags: Array.isArray(data.tags) ? data.tags : [],
				...flags,
			});
		}
	}

	result.sort((a, b) => {
		if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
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
		const label =
			node && "title" in node && node.title ? node.title : part;
		crumbs.push({ label, href: `/${acc}` });
	}

	return crumbs;
}

/**
 * Виден ли узел в списке на верхнем уровне (главная).
 * Скрыты: visible=false, locked, code, _-префикс.
 */
export function isVisibleInList(node: TreeNode): boolean {
	if (node.locked) return false;
	if (!node.visible) return false;
	if (node.isUnderscore) return false;
	if (node.type === "file" && node.ownCode) return false;
	return true;
}

/**
 * Виден ли дочерний узел внутри уже открытой папки.
 */
export function isVisibleInChildren(node: TreeNode): boolean {
	if (node.locked) return false;
	if (node.ownVisible === false) return false;
	if (node.isUnderscore) return false;
	return true;
}