import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";
import { useFavorites } from "../../context/useFavorites";
import { useTheme } from "../../context/useTheme";

function Navbar() {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef(null);
  const menuRef = useRef(null);
  const { cartCount } = useCart();
  const { favoritesCount } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsFocused(false);
      }

      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
    navigate("/login");
  };

  const handleSearch = (searchTerm) => {
    if (searchTerm.trim()) {
      navigate(`/foods?search=${encodeURIComponent(searchTerm)}`);
      setQuery("");
      setIsFocused(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch(query);
    }
  };

  const recentSearches = ["Fruits & Vegetables", "Dairy & Eggs", "Snacks"];

  const renderSearchInput = ({ id, placeholder, className }) => (
    <div className={`relative ${className}`} ref={searchRef}>
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-slate-400">
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" d="m20 20-3.5-3.5" />
        </svg>
      </span>
      <input
        id={id}
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-teal-100"
      />
      {isFocused && (
        <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl z-50">
          <div className="p-3">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Recent searches</p>
            <ul>
              {recentSearches.map((item, i) => (
                <li
                  key={i}
                  className="py-2 px-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                  onMouseDown={() => handleSearch(item)}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <nav className="sticky top-0 z-50 rounded-xl border-b border-white/10 shadow-sm" style={{ backgroundColor: '#045659' }}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">

        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 shrink-0 hover:opacity-80 transition">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-teal-700">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 9.75V19.5h13.5V9.75" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19.5v-4.5h6v4.5" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-white">YourMart</p>
            <p className="-mt-1 text-xs text-white/50">Fresh groceries in minutes</p>
          </div>
        </Link>

        {/* Desktop Search */}
        {renderSearchInput({
          id: "search",
          placeholder: "Search for fruits, vegetables, snacks...",
          className: "hidden md:block flex-1 max-w-md"
        })}

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <circle cx="12" cy="12" r="4" />
                <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 14.25A8.25 8.25 0 0 1 9.75 3a7 7 0 1 0 11.25 11.25Z" />
              </svg>
            )}
          </button>

          <Link to="/reviews" className="hidden rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20 sm:block">
            Reviews
          </Link>

          {isAuthenticated && (
            <Link to="/wishlist" className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/20">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={favoritesCount > 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
                {favoritesCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white leading-tight">
                    {favoritesCount}
                  </span>
                )}
            </Link>
          )}

          <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/20">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 6M7 13l-1.2 5M17 13l1.2 5M9 20a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-white leading-tight">
                  {cartCount}
                </span>
              )}
          </Link>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-full border border-white bg-white px-4 py-2 text-sm font-semibold text-teal-800 transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-full border border-white bg-white px-4 py-2 text-sm font-semibold text-teal-800 transition hover:bg-slate-100"
              >
                Sign up
              </Link>
            </>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setShowUserMenu((prev) => !prev)}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white ring-2 ring-white/20 transition hover:scale-105"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 1 0-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {user?.name || "Account"}
                  </p>
                  <Link to="/profile" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setShowUserMenu(false)}>
                    Profile
                  </Link>
                  <Link to="/orders" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setShowUserMenu(false)}>
                    Orders
                  </Link>
                  <Link to="/wishlist" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setShowUserMenu(false)}>
                    Wishlist
                  </Link>
                  <Link to="/reviews" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setShowUserMenu(false)}>
                    Reviews
                  </Link>
                  <Link to="/returns" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setShowUserMenu(false)}>
                    Returns
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search */}
      <div className="border-t border-white/10 px-4 py-2 md:hidden">
        {renderSearchInput({ id: "mobile-search", placeholder: "Search products...", className: "w-full" })}
      </div>
    </nav>
  );
}

export default Navbar;
