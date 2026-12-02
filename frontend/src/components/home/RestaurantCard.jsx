import { Link } from "react-router-dom";

function RestaurantCard({ restaurants = [] }) {
  const topRatedRestaurants = [...restaurants].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return (
    <section id="restaurants" className="mt-6 w-full">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-800">Popular Restaurants</h2>
        <Link
          to="/restaurants"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          See all
        </Link>
      </div>

      <div
        className="no-scrollbar flex gap-4 overflow-x-auto pb-3 scroll-smooth"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {topRatedRestaurants.map((restaurant) => (
          <Link
            to={`/restaurants/${restaurant.slug}`}
            key={restaurant.name}
            className="min-w-65 max-w-65 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            style={{ scrollSnapAlign: "start" }}
          >
            <div className="bg-slate-50 p-3">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="h-40 w-full object-contain"
              />
            </div>
            <div className="p-4">
              <h3 className="text-base font-semibold text-slate-900">{restaurant.name}</h3>
              <p className="mt-1 text-sm text-slate-600">Rating: {restaurant.rating} ⭐</p>
              <p className="text-sm text-slate-500">Delivery: {restaurant.deliveryTime}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default RestaurantCard;
