import type { NoteMeta } from "./notes";
import type { TreeNode } from "./tree";

/** Заметка доступна в публичных списках (без locked, password, visible:false). */
export function isPublicNote(n: NoteMeta): boolean {
	return !n.locked && !n.password && n.visible !== false;
}

/** Узел дерева доступен в публичных списках (без locked, visible:false). */
export function isPublicNode(n: TreeNode): boolean {
	return !n.locked && n.visible !== false;
}