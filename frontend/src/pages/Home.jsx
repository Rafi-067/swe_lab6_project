import { useEffect, useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/home/Hero";
import OfferBanner from "../components/home/OfferBanner";
import RestaurantCard from "../components/home/RestaurantCard";
import RecommendedForYou from "../components/home/RecommendedForYou";
import { fetchFoods } from "../services/foodService";
import { fetchPublicOffers } from "../services/offerService";
import { fetchRestaurants } from "../services/restaurantService";
import {
  foodItems as fallbackFoodItems,
  restaurants as fallbackRestaurants
} from "../data/homeData";

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    Promise.all([fetchRestaurants(), fetchFoods(), fetchPublicOffers()])
      .then(([restaurantData, foodData, offerData]) => {
        setRestaurants(restaurantData);
        setFoodItems(foodData);
        setOffers(offerData);
      })
      .catch(() => {
        setRestaurants(fallbackRestaurants);
        setFoodItems(fallbackFoodItems);
        setOffers([]);
      });
  }, []);

  return (
    <>
      <Navbar />
      <Hero />
      <OfferBanner offers={offers} />
      <RestaurantCard restaurants={restaurants} />
      <RecommendedForYou foodItems={foodItems} />
      <Footer />
    </>
  );
}

export default Home;
