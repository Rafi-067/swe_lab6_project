import { Link } from "react-router-dom";

function NotFound() {
	return (
		<main className="grid min-h-screen place-items-center px-4">
			<div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
				<p className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-700">404</p>
				<h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Page not found</h1>
				<p className="mt-3 text-sm leading-6 text-slate-600">The restaurant page you tried to open does not exist.</p>
				<Link to="/" className="mt-6 inline-flex rounded-full bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800">
					Go home
				</Link>
			</div>
		</main>
	);
}

export default NotFound;