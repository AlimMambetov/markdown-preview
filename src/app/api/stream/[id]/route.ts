import { NextResponse } from "next/server";
import { DRIVE_API_KEY } from "@/lib/driveKey";

export async function GET(
	req: Request,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;
	if (!id) return new NextResponse("Bad Request", { status: 400 });

	const driveUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&key=${DRIVE_API_KEY}`;

	const range = req.headers.get("range");
	const headers: Record<string, string> = {};
	if (range) headers["Range"] = range;

	let driveRes: Response;
	try {
		driveRes = await fetch(driveUrl, {
			headers,
			cache: "no-store",
		});
	} catch {
		return new NextResponse("Upstream error", { status: 502 });
	}

	if (!driveRes.ok && driveRes.status !== 206) {
		return new NextResponse("Not found", { status: driveRes.status || 404 });
	}

	const outHeaders = new Headers();
	const contentType = driveRes.headers.get("content-type");
	if (contentType) outHeaders.set("Content-Type", contentType);
	const contentLength = driveRes.headers.get("content-length");
	if (contentLength) outHeaders.set("Content-Length", contentLength);
	const contentRange = driveRes.headers.get("content-range");
	if (contentRange) outHeaders.set("Content-Range", contentRange);
	outHeaders.set("Accept-Ranges", "bytes");
	outHeaders.set("Cache-Control", "public, max-age=3600");

	return new NextResponse(driveRes.body, {
		status: driveRes.status,
		headers: outHeaders,
	});
}