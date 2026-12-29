import { NextResponse } from "next/server";
import { findNode } from "@/lib/tree";

export async function GET(req: Request) {
	const url = new URL(req.url);
	const raw = url.searchParams.get("slugs") ?? "";
	const slugs = raw
		.split(",")
		.map((s) => s.trim())
		.filter(Boolean);

	const items: {
		slug: string;
		title: string;
		type: "file" | "dir";
		description?: string;
		password?: boolean;
	}[] = [];

	for (const slug of slugs) {
		const node = findNode(slug);
		if (!node) continue;
		if (node.locked || node.visible === false) continue;
		items.push({
			slug: node.slug,
			title: node.title,
			type: node.type,
			description: node.description,
			password: node.type === "file" ? !!node.password : undefined,
		});
	}

	return NextResponse.json({ items });
}