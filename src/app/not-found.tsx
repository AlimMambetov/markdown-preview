import { Link } from "next-view-transitions";

export default function NotFound() {
	return (
		<main className="container not-found">
			<div className="not-found__code">404</div>
			<h1 className="not-found__title">Заметка не найдена</h1>
			<p className="not-found__text">
				Возможно, ссылка устарела, файл удалён или у вас нет доступа.
			</p>
			<Link href="/" className="not-found__link">
				← Вернуться на главную
			</Link>
		</main>
	);
}