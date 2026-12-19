import type { TreeNode } from "./tree";

export type AccessResult =
	| { ok: true }
	| { ok: false; reason: "locked" | "code" };

export function checkAccess(
	node: TreeNode,
	providedCode: string | undefined
): AccessResult {
	if (node.locked) return { ok: false, reason: "locked" };

	if (node.type === "file" && node.code) {
		if (!providedCode || providedCode !== node.code) {
			return { ok: false, reason: "code" };
		}
	}

	return { ok: true };
}