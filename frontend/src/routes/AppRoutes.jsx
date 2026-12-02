import { Navigate, Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import RestaurantDetails from "../pages/RestaurantDetails";
import Foods from "../pages/Foods";
import FoodDetails from "../pages/FoodDetails";
import Restaurants from "../pages/Restaurants";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import PaymentDone from "../pages/PaymentDone";
import DeliveryTracking from "../pages/DeliveryTracking";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Orders from "../pages/Orders";
import Profile from "../pages/Profile";
import Returns from "../pages/Returns";
import Favorites from "../pages/Favorites";
import Reviews from "../pages/Reviews";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import PrivateRoute from "./PrivateRoute";

function AppRoutes() {
	return (
		<Routes>
			<Route path="/" element={<Home />} />
			<Route path="/foods" element={<Foods />} />
			<Route path="/foods/:foodId" element={<FoodDetails />} />
			<Route path="/restaurants" element={<Restaurants />} />
			<Route path="/restaurants/:restaurantSlug" element={<RestaurantDetails />} />
			<Route path="/reviews" element={<Reviews />} />
			<Route path="/cart" element={<Cart />} />
			<Route path="/login" element={<Login />} />
			<Route path="/signup" element={<Signup />} />
			<Route path="/forgot-password" element={<ForgotPassword />} />
			<Route path="/reset-password" element={<ResetPassword />} />

			<Route element={<PrivateRoute />}>
				<Route path="/checkout" element={<Checkout />} />
				<Route path="/orders" element={<Orders />} />
				<Route path="/profile" element={<Profile />} />
				<Route path="/wishlist" element={<Favorites />} />
				<Route path="/favorites" element={<Navigate to="/wishlist" replace />} />
				<Route path="/returns" element={<Returns />} />
				<Route path="/delivery" element={<DeliveryTracking />} />
				<Route path="/delivery/:orderId" element={<DeliveryTracking />} />
			</Route>

			<Route path="/payment-done" element={<PaymentDone />} />
			<Route path="/home" element={<Navigate to="/" replace />} />
			<Route path="*" element={<NotFound />} />
		</Routes>
	);
}

export default AppRoutes;
