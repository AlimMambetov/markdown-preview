export function Loader({
	label,
	fullscreen = true,
}: {
	label?: string;
	fullscreen?: boolean;
}) {
	return (
		<div
			className={`loader${fullscreen ? " loader--fullscreen" : ""}`}
			role="status"
			aria-live="polite"
		>
			<span className="loader__spinner" aria-hidden="true" />
			{label && <span className="loader__label">{label}</span>}
		</div>
	);
}