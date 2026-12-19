import fs from "fs";
import path from "path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type NoteMeta = {
	slug: string;        // "folder/note2" — путь относительно content/ без .md
	title: string;
	tags: string[];
	date?: string;
};

export type Note = {
	meta: NoteMeta;
	content: string;     // Markdown без frontmatter
};

/**
 * Рекурсивно обходит content/ и возвращает метаданные всех .md файлов.
 * Скрытые папки/файлы (.obsidian, .git, .trash) игнорируются.
 */
export function getAllNotes(): NoteMeta[] {
	const notes: NoteMeta[] = [];

	function walk(dir: string) {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			if (entry.name.startsWith(".")) continue;

			const full = path.join(dir, entry.name);

			if (entry.isDirectory()) {
				walk(full);
			} else if (entry.name.endsWith(".md")) {
				const raw = fs.readFileSync(full, "utf8");
				const { data } = matter(raw);

				// если в frontmatter стоит publish: false — пропускаем
				if (data.publish === false) continue;

				const slug = path
					.relative(CONTENT_DIR, full)
					.replace(/\.md$/, "")
					.split(path.sep)
					.join("/");

				notes.push({
					slug,
					title: data.title ?? path.basename(slug),
					tags: Array.isArray(data.tags) ? data.tags : [],
					date: data.date ? String(data.date) : undefined,
				});
			}
		}
	}

	if (fs.existsSync(CONTENT_DIR)) {
		walk(CONTENT_DIR);
	}

	return notes;
}

/**
 * Читает одну заметку по slug.
 * Возвращает null, если файла нет.
 */
export function getNote(slug: string): Note | null {
	// защита от path traversal: не даём выйти за пределы content/
	const full = path.resolve(CONTENT_DIR, slug + ".md");
	if (!full.startsWith(CONTENT_DIR + path.sep)) return null;
	if (!fs.existsSync(full)) return null;

	const raw = fs.readFileSync(full, "utf8");
	const { data, content } = matter(raw);

	return {
		meta: {
			slug,
			title: data.title ?? path.basename(slug),
			tags: Array.isArray(data.tags) ? data.tags : [],
			date: data.date ? String(data.date) : undefined,
		},
		content,
	};
}