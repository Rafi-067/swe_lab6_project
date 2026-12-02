import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import hero1 from "../../assets/images/hero1.png";
import hero2 from "../../assets/images/hero2.png";
import hero3 from "../../assets/images/hero3.png";
import hero4 from "../../assets/images/hero4.png";

function Hero() {
	const slides = [
		{
			id: 1,
			title: "Fresh food, fast delivery",
			description: "Discover top-rated restaurants and popular dishes delivered to your door.",
			image: hero1,
			accent: "#0f766e",
			accentHover: "#115e59",
			soft: "#d9fffb"
		},
		{
			id: 2,
			title: "Popular foods in one place",
			description: "Browse trending meals, chef specials, and customer favorites without leaving the page.",
			image: hero2,
			accent: "#ea580c",
			accentHover: "#c2410c",
			soft: "#fff0e2"
		},
		{
			id: 3,
			title: "Restaurants you will love",
			description: "Enjoy a smooth food ordering experience with curated restaurant picks and top foods.",
			image: hero3,
			accent: "#7c3aed",
			accentHover: "#6d28d9",
			soft: "#f4ebff"
		},
		{
			id: 4,
			title: "One click to your doorstep",
			description: "Pick your favorite meal, place your order, and get it delivered fast and fresh.",
			image: hero4,
			accent: "#db2777",
			accentHover: "#be185d",
			soft: "#ffe2ef"
		}
	];

	const [activeSlide, setActiveSlide] = useState(0);

	useEffect(() => {
		const timer = setInterval(() => {
			setActiveSlide((current) => (current + 1) % slides.length);
		}, 2500);

		return () => clearInterval(timer);
	}, [slides.length]);

	return (
			<section className="w-full px-0 pt-6">
			<div
				className="hero-poster overflow-hidden border border-white/40 shadow-[0_18px_60px_rgba(15,23,42,0.08)] md:rounded-4xl"
				style={{
					"--hero-accent": slides[activeSlide].accent,
					"--hero-soft": slides[activeSlide].soft
				}}
			>
					<div className="grid min-h-105 items-center gap-6 px-4 py-6 sm:px-6 md:grid-cols-2 lg:px-8 xl:px-10">
						<div className="hero-copy max-w-xl text-slate-950">
							<h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
							{slides[activeSlide].title}
						</h1>

							<p className="mt-4 max-w-lg text-base leading-7 text-slate-700 sm:text-lg">
							{slides[activeSlide].description}
						</p>

						<div className="mt-6 flex flex-wrap gap-3">
							<Link
								to="/foods"
								className="rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.02]"
								style={{ backgroundColor: slides[activeSlide].accent }}
							>
								Show All Foods
							</Link>
							<Link
								to="/restaurants"
								className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
							>
								Show All Restaurants
							</Link>
						</div>

						<div className="mt-8 flex items-center gap-3">
							{slides.map((slide, index) => (
								<button
									key={slide.id}
									type="button"
									onClick={() => setActiveSlide(index)}
										className={`h-2.5 rounded-full transition-all duration-300 ${
											index === activeSlide ? "w-10" : "w-2.5 bg-slate-400"
									}`}
										style={{
											backgroundColor:
												index === activeSlide ? slide.accent : undefined
										}}
									aria-label={`Show slide ${index + 1}`}
								/>
							))}
						</div>
						</div>

						<div className="relative flex items-center justify-center px-4 pb-2 sm:px-6 md:px-0">
							<div className="relative h-80 w-full max-w-135 sm:h-90 lg:h-97.5">
								{slides.map((slide, index) => {
									const isActive = index === activeSlide;

									return (
										<div
											key={slide.id}
											className={`hero-image-card absolute inset-0 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-2xl transition-all duration-700 ease-out ${
												isActive
													? "translate-y-0 scale-100 opacity-100"
													: "translate-y-4 scale-95 opacity-0"
											}`}
											style={{
												boxShadow: isActive ? `0 24px 60px ${slide.accent}2b` : undefined
											}}
									>
										<img
											src={slide.image}
											alt={slide.title}
											className="h-full w-full object-cover"
										/>
									</div>
								);
								})}
							</div>
						</div>
					</div>
				</div>
			</section>
	);
}

export default Hero;
