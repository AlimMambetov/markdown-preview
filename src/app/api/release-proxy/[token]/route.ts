import { NextResponse } from "next/server";
import { decodeProxiedUrl } from "@/lib/external";

const MIME: Record<string, string> = {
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
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".png": "image/png",
	".gif": "image/gif",
	".webp": "image/webp",
	".svg": "image/svg+xml",
	".avif": "image/avif",
	".pdf": "application/pdf",
};

function mimeByExt(url: string): string {
	const ext = url.split("?")[0].match(/\.[a-z0-9]+$/i)?.[0]?.toLowerCase() ?? "";
	return MIME[ext] ?? "application/octet-stream";
}

export async function GET(
	req: Request,
	{ params }: { params: Promise<{ token: string }> }
) {
	const { token } = await params;
	const target = decodeProxiedUrl(token);

	if (!target) {
		return new NextResponse("Bad request", { status: 400 });
	}

	let url: URL;
	try {
		url = new URL(target);
	} catch {
		return new NextResponse("Bad request", { status: 400 });
	}

	if (
		url.protocol !== "https:" ||
		!(
			url.hostname === "github.com" ||
			url.hostname.endsWith(".githubusercontent.com")
		)
	) {
		return new NextResponse("Forbidden", { status: 403 });
	}

	const range = req.headers.get("range") ?? undefined;

	const upstream = await fetch(url.toString(), {
		headers: range ? { Range: range } : undefined,
		redirect: "follow",
	});

	if (!upstream.ok && upstream.status !== 206) {
		return new NextResponse("Upstream error", { status: upstream.status });
	}

	const contentType =
		mimeByExt(url.toString()) !== "application/octet-stream"
			? mimeByExt(url.toString())
			: upstream.headers.get("content-type") ?? "application/octet-stream";

	const headers = new Headers();
	headers.set("Content-Type", contentType);
	headers.set("Accept-Ranges", "bytes");
	const len = upstream.headers.get("content-length");
	if (len) headers.set("Content-Length", len);
	const cr = upstream.headers.get("content-range");
	if (cr) headers.set("Content-Range", cr);
	headers.set("Cache-Control", "public, max-age=86400");

	return new NextResponse(upstream.body, {
		status: upstream.status,
		headers,
	});
}