import type { TreeNode } from "./tree";

export type AccessResult =
	| { ok: true }
	| { ok: false; reason: "locked" | "password" | "expired" };

export function checkAccess(
	node: TreeNode,
	providedPassword: string | undefined
): AccessResult {
	if (node.locked) return { ok: false, reason: "locked" };

	if (node.type === "file" && node.expires) {
		const exp = new Date(node.expires);
		if (!isNaN(exp.getTime()) && Date.now() > exp.getTime()) {
			return { ok: false, reason: "expired" };
		}
	}

	if (node.type === "file" && node.password) {
		if (!providedPassword || providedPassword !== node.password) {
			return { ok: false, reason: "password" };
		}
	}

	return { ok: true };
}