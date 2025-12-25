import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./components/Navbar";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Signup";
import ForgotPassword from "./components/Auth/ForgotPassword";
import ResetPassword from "./components/Auth/ResetPassword";

import Home from "./components/Pages/Home";
import ProductDetails from "./components/Pages/ProductDetails";
import Cart from "./components/Pages/Cart";
import Wishlist from "./components/Pages/Wishlist";
import Checkout from "./components/Pages/Checkout";
import OrderSummary from "./components/Pages/OrderSummary";
import OrdersList from "./components/Pages/OrderList";
import Address from "./components/Pages/Address";
import AddressForm from "./components/Pages/AddressForm";
import Profile from "./components/Pages/Profile";
import ChangePassword from "./components/Pages/ChangePassword";

import AdminManageUsers from "./components/AdminManageUsers";
import AdminOrdersView from "./components/AdminOrdersView";
import AdminHome from "./components/Pages/AdminHome";
import AddProduct from "./components/Pages/AddProduct";

import DeliveryHome from "./components/Pages/DeliveryHome";
import DeliveryDashboard from "./components/Pages/DeliveryDashboard";

/* ROUTE MAPS */

const PAGE_TO_ROUTE = {
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  home: "/user",
  cart: "/cart",
  productDetails: "/product",
  wishlist: "/wishlist",
  checkout: "/checkout",
  orders: "/orders",
  address: "/address",
  addressForm: "/address-form",
  profile: "/profile",
  changePassword: "/change-password",

  adminHome: "/admin",
  adminOrdersView: "/admin/orders",
  adminManageUsers: "/admin/users",
  addProduct: "/admin/add-product",

  deliveryHome: "/delivery",
  delivery: "/delivery/dashboard",
};

const ROUTE_TO_PAGE = {
  "/login": "login",
  "/signup": "signup",
  "/user": "home",
  "/cart": "cart",
  "/product": "productDetails",
  "/wishlist": "wishlist",
  "/checkout": "checkout",
  
  "/orders": "orders",
  "/address": "address",
  "/address-form": "addressForm",
  "/profile": "profile",
  "/change-password": "changePassword",

  "/admin": "adminHome",
  "/admin/orders": "adminOrdersView",
  "/admin/users": "adminManageUsers",
  "/admin/add-product": "addProduct",

  "/delivery": "deliveryHome",
  "/delivery/dashboard": "delivery",
};

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true"
  );

  const user = JSON.parse(localStorage.getItem("user"));
  const role = user?.role;
  const username = user?.username;

  const [page, setPage] = useState(
    localStorage.getItem("currentPage") || "login"
  );
  const [pageProps, setPageProps] = useState({});
  const [filterData, setFilterData] = useState({});
  const [cartCount, setCartCount] = useState(0);

  /* PAGE → URL  */
  useEffect(() => {
    if (!isLoggedIn) return;

    let path =
      page === "orderSummary" && pageProps?.orderId
        ? `/order/${pageProps.orderId}`
        : PAGE_TO_ROUTE[page];

    if (path && location.pathname !== path) {
      navigate(path);
    }
  }, [page, pageProps, isLoggedIn]);

  /* URL → PAGE*/
  useEffect(() => {
    
      if (!isLoggedIn) {
    // Allow public auth routes
    if (
      location.pathname === "/login" ||
      location.pathname === "/signup" ||
      location.pathname === "/forgot-password" ||
      location.pathname.startsWith("/reset-password")
    ) {
      return;
    }
     navigate("/login", { replace: true });
    return;
  }

    if (location.pathname.startsWith("/order/")) {
      setPage("orderSummary");
      setPageProps({ orderId: location.pathname.split("/")[2] });
      return;
    }

    const mappedPage = ROUTE_TO_PAGE[location.pathname];
    if (mappedPage && mappedPage !== page) {
      setPage(mappedPage);
    }
  }, [location.pathname, isLoggedIn]);

  /* NAVIGATION  */
  const handleNavigate = (pageName, data = {}) => {
    setPage(pageName);
    setPageProps(data);
    setFilterData(data);
    localStorage.setItem("currentPage", pageName);
  };

  /* LOGIN */
  const handleLogin = () => {
    localStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);

    const loggedUser = JSON.parse(localStorage.getItem("user"));
    const userRole = loggedUser?.role;

    if (userRole === "admin") {
      handleNavigate("adminHome");
      navigate("/admin");
    } else if (userRole === "delivery") {
      handleNavigate("deliveryHome");
      navigate("/delivery");
    } else {
      handleNavigate("home");
      navigate("/user");
    }
  };

  /*LOGOUT*/
  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setPage("login");
    navigate("/login", { replace: true });
  };

  return (
    <>
      <Navbar
        isLoggedIn={isLoggedIn}
        username={username}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        currentPage={page}
        cartCount={cartCount}
      />

      <Routes>
        {/* REAL ROUTE */}
        <Route
          path="/cart"
          element={
            <Cart onNavigate={handleNavigate} setCartCount={setCartCount} />
          }
        />

        {/* LEGACY FLOW */}
        <Route
          path="*"
          element={
            <>
              {!isLoggedIn && page === "login" && (
                <Login onLogin={handleLogin} onNavigate={handleNavigate} />
              )}

              {!isLoggedIn && page === "signup" && (
                <Signup onNavigate={handleNavigate} />
              )}

              {!isLoggedIn && page === "forgotPassword" && (
  <ForgotPassword />
)}


              {page === "home" && role === "user" && (
                <Home
                  selectedParentCategory={filterData.parentCategory}
                  selectedSubCategory={filterData.subCategory}
                  searchText={filterData.search}
                  setCartCount={setCartCount}
                  onNavigate={handleNavigate}
                />
              )}

              {page === "productDetails" && pageProps.product && (
                <ProductDetails
                  product={pageProps.product}
                  onNavigate={handleNavigate}
                  setCartCount={setCartCount}
                />
              )}

              {page === "wishlist" && (
                <Wishlist
                  onNavigate={handleNavigate}
                  setCartCount={setCartCount}
                />
              )}

              {page === "checkout" && (
                <Checkout
                  onNavigate={handleNavigate}
                  setCartCount={setCartCount}
                />
              )}

              {page === "orders" && (
                <OrdersList onNavigate={handleNavigate} />
              )}

              {page === "orderSummary" && (
                <OrderSummary pageParams={pageProps} />
              )}

              {page === "address" && (
                <Address onNavigate={handleNavigate} />
              )}

              {page === "addressForm" && (
                <AddressForm
                  onNavigate={handleNavigate}
                  pageProps={pageProps}
                />
              )}

              {page === "profile" && <Profile />}
              {page === "changePassword" && <ChangePassword />}

              {page === "deliveryHome" && role === "delivery" && (
                <DeliveryHome onNavigate={handleNavigate} />
              )}

              {page === "delivery" && role === "delivery" && (
                <DeliveryDashboard
                  pageProps={pageProps}
                  onNavigate={handleNavigate}
                />
              )}

              {page === "adminHome" && role === "admin" && (
                <AdminHome onNavigate={handleNavigate} />
              )}

              {page === "adminOrdersView" && role === "admin" && (
                <AdminOrdersView />
              )}

              {page === "adminManageUsers" && role === "admin" && (
                <AdminManageUsers />
              )}

              {page === "addProduct" && role === "admin" && (
                <AddProduct onNavigate={handleNavigate} product={pageProps} />
              )}
            </>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

      </Routes>

      <ToastContainer position="bottom-right" autoClose={3000} />
    </>
  );
}
