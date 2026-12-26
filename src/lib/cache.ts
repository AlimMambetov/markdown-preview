const isDev = process.env.NODE_ENV !== "production";

/**
 * Простая мемоизация без аргументов.
 * В dev — не кэширует (чтобы видеть изменения файлов), в prod — кэширует.
 */
export function memoize<T>(fn: () => T): () => T {
	let cached: T | undefined;
	let has = false;

	return () => {
		if (isDev) return fn();
		if (!has) {
			cached = fn();
			has = true;
		}
		return cached as T;
	};
}