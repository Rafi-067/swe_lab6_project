import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import HeartButton from "../components/common/HeartButton";
import { useFavorites } from "../context/useFavorites";
import { fetchRestaurants } from "../services/restaurantService";
import { restaurants as fallbackRestaurants } from "../data/homeData";

function Restaurants() {
	const [restaurants, setRestaurants] = useState([]);
	const { isRestaurantFavorited, toggleFavoriteRestaurant } = useFavorites();

	useEffect(() => {
		fetchRestaurants()
			.then((data) => setRestaurants(data))
			.catch(() => setRestaurants(fallbackRestaurants));
	}, []);

	return (
		<>
			<Navbar />
			<main className="mx-auto w-full max-w-7xl pb-10 pt-6">
				<div className="mb-6 flex items-center justify-between gap-3">
					<div>
						<h1 className="text-3xl font-black tracking-tight text-slate-950">All Restaurants</h1>
						<p className="mt-1 text-sm text-slate-600">Choose your favorite place and explore menu items.</p>
					</div>
					<Link
						to="/"
						className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
					>
						Back home
					</Link>
				</div>

				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{restaurants.map((restaurant) => (
						<Link
							key={restaurant.slug}
							to={`/restaurants/${restaurant.slug}`}
							className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
						>
							<div className="relative bg-slate-50 p-4">
								<img src={restaurant.image} alt={restaurant.name} className="h-44 w-full object-contain" />
								<span className="absolute top-3 right-3">
									<HeartButton
										isFavorited={isRestaurantFavorited(restaurant.slug)}
										onToggle={() => toggleFavoriteRestaurant(restaurant)}
										size={18}
									/>
								</span>
							</div>
							<div className="p-4">
								<h2 className="text-lg font-semibold text-slate-900">{restaurant.name}</h2>
								<p className="mt-2 text-sm leading-6 text-slate-600">{restaurant.description}</p>
								<div className="mt-4 flex items-center justify-between text-sm text-slate-500">
									<span>Rating {restaurant.rating} ⭐</span>
									<span>{restaurant.deliveryTime}</span>
								</div>
							</div>
						</Link>
					))}
				</div>
			</main>
			<Footer />
		</>
	);
}

export default Restaurants;
