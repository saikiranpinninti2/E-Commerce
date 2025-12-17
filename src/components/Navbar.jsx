import React, { useState, useEffect } from "react";
import "./Navbar.css";

const Navbar = ({isLoggedIn,
  onNavigate,
  onLogout,
  currentPage,
  cartCount,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const role = user?.role || localStorage.getItem("role");

  const [parentCategories, setParentCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [hoverParent, setHoverParent] = useState("");
  const [activeParent, setActiveParent] = useState("");

  /* FETCH PARENT CATEGORIES */
  useEffect(() => {
    fetchParentCategories();
  }, []);

  /* SYNC ACTIVE CATEGORY FROM PAGE */
  useEffect(() => {
    if (currentPage !== "home") {
      setActiveParent("");
      return;
    }
    const saved = localStorage.getItem("activeParent");
    setActiveParent(saved || "home");
  }, [currentPage]);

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

  /* USER CATEGORY NAVIGATION */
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
        <h1 className="logo">BuyKart</h1>

        {/* SEARCH BOX (only for user) */}
        {isLoggedIn && role === "user" && (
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
                <button
                  className={`cart-btn ${
                    currentPage === "cart" ? "active-nav" : ""
                  }`}
                  onClick={() => onNavigate("cart")}
                >
                  <div className="cart-icon-wrapper">
                    🛒 Cart
                    {cartCount > 0 && (
                      <span className="cart-badge">{cartCount}</span>
                    )}
                  </div>
                </button>
              </>
            )}

            {/* DELIVERY NAVIGATION */}
            {isLoggedIn && role === "delivery" && (
              <>
                <button
                  className={`mini-btn ${
                    currentPage === "deliveryHome" ? "active-nav" : ""
                  }`}
                  onClick={() => onNavigate("deliveryHome")}
                >
                  Home
                </button>

                <button
                  className={`mini-btn ${
                    currentPage === "delivery" ? "active-nav" : ""
                  }`}
                  onClick={() => onNavigate("delivery")}
                >
                  Delivery Panel
                </button>
              </>
            )}

            {/* ADMIN NAVIGATION */}
            {isLoggedIn && role === "admin" && (
              <>
                <button
                  className={`mini-btn ${
                    currentPage === "adminHome" ? "active-nav" : ""
                  }`}
                  onClick={() => onNavigate("adminHome")}
                >
                  Home
                </button>
       
                <button
                  className={`mini-btn ${
                    currentPage === "adminOrdersView" ? "active-nav" : ""
                  }`}
                  onClick={() => onNavigate("adminOrdersView")}
                >
                  Orders
                </button> 

                <button
                  className={`mini-btn ${
                    currentPage === "adminManageUsers" ? "active-nav" : ""
                  }`}
                  onClick={() => onNavigate("adminManageUsers")}
                >
                  Manage Role
                </button>

              </>
            )}

            {/* PROFILE DROPDOWN */}
            <li className="dropdown">
              <div
                className="login-btn"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                👤 {isLoggedIn ? (user?.username ) : "Login"}
              </div>

              <div className="dropdown-menu">
                {!isLoggedIn ? (
                  <>
                    <div className="signup-link" onClick={() => onNavigate("signup")}>
                      Sign Up
                    </div>
                    <div className="signup-link" onClick={() => onNavigate("login")}>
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
                        <div className="dropdown-item" onClick={() => onNavigate("orders")}>
                          Orders
                        </div>
                        <div className="dropdown-item" onClick={() => onNavigate("wishlist")}>
                          Wishlist
                        </div>
                        <div className="dropdown-item" onClick={() => onNavigate("address")}>
                          Address
                        </div>
                      </>
                    )}

                    <div
                      className="dropdown-item"
                      onClick={() => onNavigate("changePassword")}
                     >
                      Change Password
                    </div>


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

      {/* USER CATEGORY BAR */}
      {isLoggedIn && role === "user" && (
        <div className="category-bar">
          <button
            className={activeParent === "home" ? "active-parent" : ""}
            onClick={() => navigateToHomeWithParent("home")}
          >
            Home
          </button>

          {parentCategories.map((parent, index) => (
            <div
              key={index}
              className="category-item"
              onMouseEnter={() => fetchSubCategories(parent)}
              onMouseLeave={() => setSubCategories([])}
            >
              <button
                className={activeParent === parent ? "active-parent" : ""}
                onClick={() => navigateToHomeWithParent(parent)}
              >
                {parent}
              </button>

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
