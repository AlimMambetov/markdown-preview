function pad(n: number): string {
	return String(n).padStart(2, "0");
}

/** YYYY.MM.DD — только дата */
export function formatDateOnly(raw: unknown): string | undefined {
	if (raw === undefined || raw === null || raw === "") return undefined;

	if (raw instanceof Date) {
		if (isNaN(raw.getTime())) return undefined;
		return `${raw.getFullYear()}.${pad(raw.getMonth() + 1)}.${pad(raw.getDate())}`;
	}

	const s = String(raw).trim();
	if (!s) return undefined;

	const iso = s.match(/^(\d{4})[-.](\d{2})[-.](\d{2})/);
	if (iso) {
		const [, y, m, d] = iso;
		return `${y}.${m}.${d}`;
	}

	const dt = new Date(s);
	if (!isNaN(dt.getTime())) {
		return `${dt.getFullYear()}.${pad(dt.getMonth() + 1)}.${pad(dt.getDate())}`;
	}

	return s;
}

/** HH:mm — только время */
export function formatTimeOnly(raw: unknown): string | undefined {
	if (raw === undefined || raw === null || raw === "") return undefined;

	if (raw instanceof Date) {
		if (isNaN(raw.getTime())) return undefined;
		return `${pad(raw.getHours())}:${pad(raw.getMinutes())}`;
	}

	const s = String(raw).trim();
	if (!s) return undefined;

	// HH:mm или HH:mm:ss
	const t = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
	if (t) {
		return `${pad(parseInt(t[1], 10))}:${t[2]}`;
	}

	// ISO с временем
	const iso = s.match(/^\d{4}[-.]\d{2}[-.]\d{2}[T ](\d{2}):(\d{2})/);
	if (iso) {
		return `${iso[1]}:${iso[2]}`;
	}

	const dt = new Date(s);
	if (!isNaN(dt.getTime())) {
		return `${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
	}

	return s;
}

/** YYYY.MM.DD HH:mm — дата + время (для updated) */
export function formatDateTime(raw: unknown): string | undefined {
	if (raw === undefined || raw === null || raw === "") return undefined;

	if (raw instanceof Date) {
		if (isNaN(raw.getTime())) return undefined;
		const date = `${raw.getFullYear()}.${pad(raw.getMonth() + 1)}.${pad(raw.getDate())}`;
		const hh = raw.getHours();
		const mm = raw.getMinutes();
		if (hh === 0 && mm === 0) return date;
		return `${date} ${pad(hh)}:${pad(mm)}`;
	}

	const s = String(raw).trim();
	if (!s) return undefined;

	const iso = s.match(/^(\d{4})[-.](\d{2})[-.](\d{2})(?:[T ](\d{2}):(\d{2}))?/);
	if (iso) {
		const [, y, m, d, hh, mm] = iso;
		return hh && mm ? `${y}.${m}.${d} ${hh}:${mm}` : `${y}.${m}.${d}`;
	}

	const dt = new Date(s);
	if (!isNaN(dt.getTime())) {
		return formatDateTime(dt);
	}

	return s;
}