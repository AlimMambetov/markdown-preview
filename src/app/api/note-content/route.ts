import { NextResponse } from "next/server";
import { findNode } from "@/lib/tree";
import { getNote } from "@/lib/notes";
import { renderMarkdown } from "@/lib/markdown";
import { buildCollectionNav, resolveNoteNav } from "@/lib/collectionNav";
import { getBacklinks } from "@/lib/backlinks";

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

	const note = getNote(slug);
	if (!note) return NextResponse.json({ ok: false }, { status: 404 });

	const html = await renderMarkdown(note.content, note.meta.slug, password);

	const collectionNav = buildCollectionNav();
	const nav = resolveNoteNav(note.meta, collectionNav);

	const backlinks = note.meta.backlinks
		? getBacklinks(note.meta.slug).map((b) => ({
			slug: b.note.slug,
			title: b.note.title,
			tags: b.note.tags,
		}))
		: [];

	return NextResponse.json({
		ok: true,
		html,
		title: note.meta.title,
		description: note.meta.description ?? null,
		authors: note.meta.authors,
		date: note.meta.date ?? null,
		time: note.meta.time ?? null,
		updated: note.meta.updated ?? null,
		collection: note.meta.collection ?? null,
		tags: note.meta.tags,
		order: note.meta.order ?? null,
		prev: nav.prev ?? null,
		next: nav.next ?? null,
		backlinks,
		showBacklinks: note.meta.backlinks === true,
	});
}