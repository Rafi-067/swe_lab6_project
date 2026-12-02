import { Link } from "react-router-dom";
import { useCart } from "../../context/useCart";

function isOutOfStock(food) {
	return Number.isFinite(Number(food.quantity)) && Number(food.quantity) <= 0;
}

function FoodCard({ foodItems = [] }) {
	const { addToCart } = useCart();
	const availableFoods = foodItems.filter((food) => food.isAvailable);

	const categories = [...new Set(availableFoods.map((food) => food.category))]
		.map((category) => {
			const foodsByCategory = availableFoods
				.filter((food) => food.category === category)
				.sort((a, b) => b.rating - a.rating);

			const averageRating =
				foodsByCategory.reduce((sum, food) => sum + food.rating, 0) / foodsByCategory.length;

			return {
				category,
				foods: foodsByCategory,
				averageRating
			};
		})
		.sort((a, b) => b.averageRating - a.averageRating)
		.slice(0, 3);

	return (
		<section id="foods" className="mt-8 w-full">
			<div className="mb-4 flex items-center justify-between gap-3">
				<h2 className="text-2xl font-extrabold tracking-tight text-slate-800">Popular Foods</h2>
				<Link
					to="/foods"
					className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
				>
					See all
				</Link>
			</div>

			<div className="space-y-6">
				{categories.map(({ category, foods }) => (
					<div key={category}>
						<h3 className="mb-3 text-lg font-semibold text-slate-700">
							{category} Top Foods
						</h3>

						<div
							className="no-scrollbar flex gap-4 overflow-x-auto pb-3 scroll-smooth"
							style={{ scrollSnapType: "x mandatory" }}
						>
							{foods.map((food) => (
								<article
									key={food.id}
									className="flex min-w-72 max-w-72 shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
									style={{ scrollSnapAlign: "start" }}
								>
									<Link to={`/foods/${food.id}`} className="block bg-slate-50 p-3">
										<img src={food.image} alt={food.name} className="h-40 w-full object-contain" />
									</Link>

									<div className="flex h-full flex-col p-4">
										<Link to={`/foods/${food.id}`}>
											<h4 className="text-base font-semibold text-slate-900 hover:text-teal-700">{food.name}</h4>
										</Link>
										<p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
											{food.restaurantName}
										</p>
										<p className="mt-1 line-clamp-2 text-sm text-slate-600">{food.description}</p>

										<div className="mt-2 mb-3 flex items-center justify-between text-sm">
											<span className="font-semibold text-teal-700">${food.price.toFixed(2)}</span>
											<span className="text-slate-600">{food.rating} ⭐</span>
										</div>

										<button
											type="button"
											onClick={() => addToCart(food, 1)}
											disabled={isOutOfStock(food)}
											className="mt-auto pt-1 w-full rounded-full bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
										>
											{isOutOfStock(food) ? "Out of stock" : "Add to cart"}
										</button>
									</div>
								</article>
							))}
						</div>
					</div>
				))}
			</div>
		</section>
	);
}

export default FoodCard;
