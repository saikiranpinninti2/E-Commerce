import React, { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./components/Navbar";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Signup";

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
import ChangePassword from "./components/Pages/ChangePassword"

import AdminManageUsers from "./components/AdminManageUsers";
import AdminOrdersView from "./components/AdminOrdersView";
import AdminHome from "./components/Pages/AdminHome";
import AddProduct from "./components/Pages/AddProduct";

import DeliveryHome from "./components/Pages/DeliveryHome";
import DeliveryDashboard from "./components/Pages/DeliveryDashboard";

export default function App() {
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const username = storedUser?.username ;
  const role = storedUser?.role || localStorage.getItem("role");
  

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true"
  );

  const [page, setPage] = useState(
    localStorage.getItem("currentPage") || "login"
  );

  const [pageProps, setPageProps] = useState({});
  const [filterData, setFilterData] = useState({});
  const [cartCount, setCartCount] = useState(0);

  /* AUTO REDIRECT ON ROLE CHANGE / REFRESH */
  useEffect(() => {
    if (!isLoggedIn) return;

    if (role === "user") {
      handleNavigate("home");
    }

    if (role === "delivery") {
      handleNavigate("deliveryHome");
    }

    if (role === "admin") {
      handleNavigate("adminHome");
    }
  }, [role, isLoggedIn]);

  /*NAVIGATION */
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

    if (role === "admin") handleNavigate("adminHome");
    else if (role === "delivery") handleNavigate("deliveryHome");
    else handleNavigate("home");
  };

  /* LOGOUT */
  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setPage("login");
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

      {/* AUTH */}
      {!isLoggedIn && page === "login" && (
        <Login onLogin={handleLogin} onNavigate={handleNavigate} />
      )}

      {!isLoggedIn && page === "signup" && (
        <Signup onNavigate={handleNavigate} />
      )}

      {/* USER */}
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
  
      {page === "cart" && <Cart onNavigate={handleNavigate} setCartCount={setCartCount} />}
      {page === "wishlist" && <Wishlist onNavigate={handleNavigate} setCartCount={setCartCount} />}
      {page === "checkout" && <Checkout onNavigate={handleNavigate} setCartCount={setCartCount} />}
      {page === "orderSummary" && <OrderSummary pageParams={pageProps} />}
      {page === "orders" && <OrdersList onNavigate={handleNavigate} />}
      {page === "address" && <Address onNavigate={handleNavigate} />}
      {page === "addressForm" && <AddressForm onNavigate={handleNavigate} pageProps={pageProps} />}
      {page === "profile" && <Profile />}
      {page === "changePassword" && <ChangePassword />}


      {/* DELIVERY */}
      {page === "deliveryHome" && role === "delivery" && (
        <DeliveryHome onNavigate={handleNavigate} />
      )}

     {page === "delivery" && role === "delivery" && (
        <DeliveryDashboard pageProps={pageProps} onNavigate={handleNavigate} />
      )}


      {/* ADMIN */}
      {page === "adminManageUsers" && role === "admin" && <AdminManageUsers />}
      {page === "adminOrdersView" && role === "admin" && <AdminOrdersView />}
      {page === "addProduct" && role === "admin" && <AddProduct 
          onNavigate={handleNavigate} 
          product={pageProps}
       />}
      {page === "adminHome" && role === "admin" && <AdminHome  onNavigate={handleNavigate} />}


      <ToastContainer position="bottom-right" autoClose={3000} />
    </>
  );
}
