import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content");

const MIME: Record<string, string> = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".svg": "image/svg+xml",
	".avif": "image/avif",
	".mp4": "video/mp4",
	".webm": "video/webm",
	".ogg": "video/ogg",
	".mov": "video/quicktime",
	".m4v": "video/x-m4v",
	".mp3": "audio/mpeg",
	".wav": "audio/wav",
	".m4a": "audio/mp4",
	".flac": "audio/flac",
	".aac": "audio/aac",
	".pdf": "application/pdf",
};

function readFrontmatter(fullPath: string): Record<string, any> {
	try {
		const raw = fs.readFileSync(fullPath, "utf8");
		return matter(raw).data ?? {};
	} catch {
		return {};
	}
}

function isLockedPath(rel: string): boolean {
	const parts = rel.split("/").filter(Boolean);
	let acc = "";

	for (let i = 0; i < parts.length - 1; i++) {
		acc = acc ? `${acc}/${parts[i]}` : parts[i];
		const indexMd = path.join(CONTENT_DIR, acc, "index.md");
		if (fs.existsSync(indexMd)) {
			const data = readFrontmatter(indexMd);
			if (data.locked === true) return true;
		}
	}

	return false;
}

export async function GET(
	req: Request,
	{ params }: { params: Promise<{ path: string[] }> }
) {
	const { path: parts } = await params;
	const rel = parts.join("/");

	const full = path.resolve(CONTENT_DIR, rel);
	if (!full.startsWith(CONTENT_DIR + path.sep)) {
		return new NextResponse("Forbidden", { status: 403 });
	}

	if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
		return new NextResponse("Not found", { status: 404 });
	}

	if (isLockedPath(rel)) {
		return new NextResponse("Not found", { status: 404 });
	}

	const url = new URL(req.url);
	const password = url.searchParams.get("password");

	// Проверка пароля у файла-владельца (если это .md с password) — для вложений
	// ищем ближайший index.md с password в папках-предках
	const parts2 = rel.split("/").filter(Boolean);
	let acc = "";
	for (let i = 0; i < parts2.length - 1; i++) {
		acc = acc ? `${acc}/${parts2[i]}` : parts2[i];
		const indexMd = path.join(CONTENT_DIR, acc, "index.md");
		if (fs.existsSync(indexMd)) {
			const data = readFrontmatter(indexMd);
			if (typeof data.password === "string" && data.password) {
				if (!password || password !== data.password) {
					return new NextResponse("Not found", { status: 404 });
				}
			}
		}
	}

	const ext = path.extname(full).toLowerCase();
	const mime = MIME[ext] ?? "application/octet-stream";
	const data = fs.readFileSync(full);

	return new NextResponse(data, {
		headers: {
			"Content-Type": mime,
			"Cache-Control": "public, max-age=31536000, immutable",
		},
	});
}