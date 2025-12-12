import React, { useState, useEffect } from "react";
import "./Navbar.css";

const Navbar = ({
  isLoggedIn,
  username,
  onNavigate,
  onLogout,
  currentPage,
  cartCount, 
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const storedUser = localStorage.getItem("user");
  const stored = storedUser ? JSON.parse(storedUser) : null;
  const role = stored ? stored.role : localStorage.getItem("role");

  const [searchValue, setSearchValue] = useState("");

  const [parentCategories, setParentCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [hoverParent, setHoverParent] = useState("");
  const [activeParent, setActiveParent] = useState("");

  // Load Parent categories initially
useEffect(() => {
  fetchParentCategories();
}, []);

// Sync active category with page
useEffect(() => {
  if (currentPage !== "home") {
    setActiveParent("");
    return;
  }

  const saved = localStorage.getItem("activeParent");
  setActiveParent(saved || "home");

}, [currentPage]);




  // Fetch parent categories
  const fetchParentCategories = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/parent-categories");
      const data = await res.json();
      if (data.success) {
        setParentCategories(data.parents.map((p) => p.parent_category));
      }
    } catch (err) {
      console.error("fetchParentCategories error", err);
    }
  };

  // Fetch subcategories
  const fetchSubCategories = async (parent) => {
    setHoverParent(parent);
    try {
      const res = await fetch(
        "http://localhost:5000/api/sub-categories/" + parent
      );
      const data = await res.json();
      if (data.success) {
        setSubCategories(data.sub);
      }
    } catch (err) {
      console.error("fetchSubCategories error", err);
    }
  };

  // Navigate to home with selected parent category
  const navigateToHomeWithParent = (parentValue) => {
    localStorage.setItem("activeParent", parentValue);
    setActiveParent(parentValue);

    if (parentValue === "home") {
      localStorage.removeItem("selectedSubCategory");
      localStorage.removeItem("selectedParentCategory");
      onNavigate("home", {});
    } else {
      localStorage.setItem("selectedParentCategory", parentValue);
      onNavigate("home", { parentCategory: parentValue });
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-container">

        {/* LOGO */}
        <h1 className="logo"> BuyKart </h1>

        {/* SEARCH BOX */}
        {isLoggedIn && (
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                onNavigate("home", { search: searchValue })
              }
            />
            <button onClick={() => onNavigate("home", { search: searchValue })}>
              Search
            </button>
          </div>
        )}

        <div className={`menu-wrapper ${menuOpen ? "active" : ""}`}>
          <ul className="nav-links">

            {/* USER NAVIGATION */}
            {isLoggedIn && role === "user" && (
              <>
                {/* CART BUTTON */}
                <button className="cart-btn" onClick={() => onNavigate("cart")}>
                  <div className="cart-icon-wrapper">
                    🛒 Cart

                    {cartCount > 0 && (
                      <span className="cart-badge">{cartCount}</span>
                    )}
                  </div>
                </button>
              </>
            )}
         
           {/*Delivery Agent Navigation*/}

           {isLoggedIn && role === "delivery" && (
            <>
            <button className="mini-btn"
            onClick={() => onNavigate("deliveryHome")}
            >
              Home
              </button>
              
              <button className="mini-btn" onClick={() => onNavigate("delivery")}>
                Delivery Panel
              </button>
           
              
              </>
              
           )}
            {/* ADMIN NAVIGATION */}
            {isLoggedIn && role === "admin"&& (
              <>
                <button
                  className="mini-btn"
                  onClick={() => onNavigate("adminhome")}
                >
                  Home
                </button>
                <button
                  className="mini-btn"
                  onClick={() => onNavigate("adminManageUsers")}
                >
                  Manage Role
                </button>
                <button
                  className="mini-btn"
                  onClick={() => onNavigate("addProduct")}
                >
                  Add Product
                </button>
              </>
            )}

            {/* PROFILE DROPDOWN */}
            <li className="dropdown">
              <div
                className="login-btn"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                👤 {isLoggedIn ? username : "Login"}
              </div>

              <div className="dropdown-menu">
                {!isLoggedIn ? (
                  <>
                    <div
                      className="signup-link"
                      onClick={() => onNavigate("signup")}
                    >
                      Sign Up
                    </div>
                    <div
                      className="signup-link"
                      onClick={() => onNavigate("login")}
                    >
                      Login
                    </div>
                  </>
                ) : (
                  <>
                  
                    <div
                      className="dropdown-item"
                      onClick={() => onNavigate("profile")}
                    >
                      My Profile
                    </div>

                  {role === "user" && (
                    <>
                    <div
                      className="dropdown-item"
                      onClick={() => onNavigate("orders")}
                    >
                      Orders
                    </div>

                    <div
                      className="dropdown-item"
                      onClick={() => onNavigate("wishlist")}
                    >
                      Wishlist
                    </div>

                    <div
                      className="dropdown-item"
                      onClick={() => onNavigate("address")}
                    >
                      Address
                    </div>
                    </>
                  )}

                    <div
                      className="dropdown-item logout-btn"
                      onClick={() => {
                        onLogout();
                        onNavigate("login");
                      }}
                    >
                      Logout
                    </div>
                  </>
                )}
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* CATEGORY BAR */}
      {isLoggedIn && role === "user" && (
        <div className="category-bar">
          {/* HOME */}
          <button
            className={activeParent === "home" ? "active-parent" : ""}
            onClick={() => navigateToHomeWithParent("home")}
          >
            Home
          </button>

          {/* PARENT CATEGORIES */}
          {parentCategories.map((parent, index) => (
            <div
              key={index}
              className="category-item"
              onMouseEnter={() => fetchSubCategories(parent)}
              onMouseLeave={() => setSubCategories([])}
            >
              <button
                className={
                  activeParent === parent ? "active-parent" : ""
                }
                onClick={() => navigateToHomeWithParent(parent)}
              >
                {parent}
              </button>

              {/* SUB CATEGORY DROPDOWN */}
              {subCategories.length > 0 && hoverParent === parent && (
                <div className="dropdown-category">
                  {subCategories.map((sub, idx) => (
                    <div
                      key={idx}
                      className="dropdown-category-item"
                      onClick={() => {
                        localStorage.setItem("selectedSubCategory", sub.category);
                        localStorage.setItem("activeParent", parent);
                        setActiveParent(parent);
                        onNavigate("home", { subCategory: sub.category });
                      }}
                    >
                      {sub.category}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
