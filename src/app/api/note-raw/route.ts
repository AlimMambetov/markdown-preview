import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { findNode } from "@/lib/tree";

const CONTENT_DIR = path.join(process.cwd(), "content");

function stripFrontmatter(raw: string): string {
	const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
	return m ? raw.slice(m[0].length) : raw;
}

export async function GET(req: Request) {
	const url = new URL(req.url);
	const slug = url.searchParams.get("slug") ?? "";
	const password = url.searchParams.get("password") ?? "";

	if (!slug) return NextResponse.json({ ok: false }, { status: 400 });

	const node = findNode(slug);
	if (!node || node.type !== "file") {
		return NextResponse.json({ ok: false }, { status: 404 });
	}
	if (node.locked) {
		return NextResponse.json({ ok: false }, { status: 404 });
	}
	if (node.password && node.password !== password) {
		return NextResponse.json({ ok: false }, { status: 401 });
	}

	const full = path.resolve(CONTENT_DIR, slug + ".md");
	if (!full.startsWith(CONTENT_DIR + path.sep) || !fs.existsSync(full)) {
		return NextResponse.json({ ok: false }, { status: 404 });
	}

	const raw = fs.readFileSync(full, "utf8");
	return NextResponse.json({ ok: true, content: stripFrontmatter(raw) });
}