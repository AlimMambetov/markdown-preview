"use client";

import { useEffect, useState } from "react";

export function useStorageValue<T>(options: {
	read: () => T;
	event: string;
}): T {
	const { read, event } = options;
	const [value, setValue] = useState<T>(() => read());

	useEffect(() => {
		const update = () => setValue(read());
		update();
		window.addEventListener(event, update);
		window.addEventListener("storage", update);
		return () => {
			window.removeEventListener(event, update);
			window.removeEventListener("storage", update);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [event]);

	return value;
}