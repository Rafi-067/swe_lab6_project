import { useEffect, useMemo, useState } from "react";
import { useAuth } from "./useAuth";
import CartContext from "./cartContextInstance";
import { fetchPublicOffers } from "../services/offerService";
import { applyOfferPrice } from "../utils/offerPricing";

const STORAGE_KEY_CART = "cartItems";

function getUserStorageKey(baseKey, user) {
	const userId = user?.id ? encodeURIComponent(user.id) : "anonymous";
	return `${baseKey}:${userId}`;
}

function loadFromStorage(key) {
	try {
		const data = localStorage.getItem(key);
		return data ? JSON.parse(data) : [];
	} catch {
		return [];
	}
}

function saveToStorage(key, data) {
	try {
		localStorage.setItem(key, JSON.stringify(data));
	} catch {
		// localStorage full or unavailable - silently fail
	}
}

function getFoodStock(food) {
	const stock = Number(food?.quantity);
	return Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : null;
}

function clampQuantity(quantity, stock) {
	if (stock === null) {
		return quantity;
	}

	return Math.min(quantity, stock);
}

export function CartProvider({ children }) {
	const { user } = useAuth();
	const cartStorageKey = useMemo(() => getUserStorageKey(STORAGE_KEY_CART, user), [user]);
	const [cartItems, setCartItems] = useState([]);
	const [offers, setOffers] = useState([]);
	const [hydratedKey, setHydratedKey] = useState("");

	useEffect(() => {
		queueMicrotask(() => {
			setCartItems(loadFromStorage(cartStorageKey));
			setHydratedKey(cartStorageKey);
		});
	}, [cartStorageKey]);

	useEffect(() => {
		if (hydratedKey !== cartStorageKey) return;
		saveToStorage(cartStorageKey, cartItems);
	}, [cartItems, cartStorageKey, hydratedKey]);

	useEffect(() => {
		let isMounted = true;

		fetchPublicOffers()
			.then((offerData) => {
				if (isMounted) setOffers(offerData);
			})
			.catch(() => {
				if (isMounted) setOffers([]);
			});

		return () => {
			isMounted = false;
		};
	}, []);

	const addToCart = (food, quantity = 1) => {
		if (!food || quantity <= 0) {
			return;
		}

		const stock = getFoodStock(food);
		if (food.isAvailable === false || stock === 0) {
			return;
		}

		setCartItems((currentItems) => {
			const existingItem = currentItems.find((item) => item.id === food.id);

			if (existingItem) {
				return currentItems.map((item) =>
					item.id === food.id
						? {
								...item,
								image: food.image,
								price: food.price,
								originalPrice: food.originalPrice || food.price,
								restaurantId: food.restaurantId,
								restaurantSlug: food.restaurantSlug,
								restaurantName: food.restaurantName,
								stock,
								quantity: clampQuantity(item.quantity + quantity, stock)
							}
						: item
				);
			}

			const nextQuantity = clampQuantity(quantity, stock);
			if (nextQuantity <= 0) {
				return currentItems;
			}

			return [
				...currentItems,
				{
					id: food.id,
					name: food.name,
					image: food.image,
					price: food.price,
					originalPrice: food.originalPrice || food.price,
					restaurantId: food.restaurantId,
					restaurantSlug: food.restaurantSlug,
					restaurantName: food.restaurantName,
					quantity: nextQuantity,
					stock
				}
			];
		});
	};

	const updateQuantity = (foodId, quantity) => {
		setCartItems((currentItems) => {
			if (quantity <= 0) {
				return currentItems.filter((item) => item.id !== foodId);
			}

			return currentItems.map((item) => {
				if (item.id !== foodId) {
					return item;
				}

				return { ...item, quantity: clampQuantity(quantity, item.stock ?? null) };
			});
		});
	};

	const removeFromCart = (foodId) => {
		setCartItems((currentItems) => currentItems.filter((item) => item.id !== foodId));
	};

	const updateItemStock = (foodId, stock) => {
		setCartItems((currentItems) =>
			currentItems.map((item) => (item.id === foodId ? { ...item, stock } : item))
		);
	};

	const clearCart = () => {
		setCartItems([]);
	};

	const cartCount = useMemo(
		() => cartItems.reduce((count, item) => count + item.quantity, 0),
		[cartItems]
	);
	const pricedCartItems = useMemo(
		() => cartItems.map((item) => applyOfferPrice({ ...item, price: item.originalPrice || item.price }, offers)),
		[cartItems, offers]
	);

	const subtotal = useMemo(
		() => pricedCartItems.reduce((sum, item) => sum + item.discountedPrice * item.quantity, 0),
		[pricedCartItems]
	);
	const originalSubtotal = useMemo(
		() => pricedCartItems.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0),
		[pricedCartItems]
	);
	const discountTotal = Math.max(0, originalSubtotal - subtotal);

	const deliveryFee = subtotal > 0 ? 2.99 : 0;
	const serviceFee = subtotal > 0 ? 1.5 : 0;
	const total = subtotal + deliveryFee + serviceFee;

	const value = {
		cartItems: pricedCartItems,
		originalCartItems: cartItems,
		cartCount,
		subtotal,
		originalSubtotal,
		discountTotal,
		deliveryFee,
		serviceFee,
		total,
		addToCart,
		updateQuantity,
		removeFromCart,
		updateItemStock,
		clearCart
	};

	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
