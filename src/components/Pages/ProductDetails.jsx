import React, {useState} from "react";
import api from "../../api";
import { toast } from "react-toastify";
import "./ProductDetails.css";

export default function ProductDetails({ product, onNavigate,setCartCount }) {
  
   

  // Store selected options
const [selectedOptions, setSelectedOptions] = useState({});

 //Add to cart
 const user = JSON.parse(localStorage.getItem("user"));

const addToCart = async () => {
  try {
    await api.post("/api/cart/add", {
      user_id: user.id,
      product_id: product.id
    });

    const res = await api.get(`/api/cart/${user.id}`);
    setCartCount(res.data.cart.length);

    toast.success("Added to cart!");
  } catch (err) {
    console.error(err);
  }
};


// Handle option change
const handleChange = (key, value) => {
  setSelectedOptions((prev) => ({
    ...prev,
    [key]: value,
  }));
};


  // Parse options safely
  const options =
    typeof product.options === "string"
      ? JSON.parse(product.options)
      : product.options;

  return (
    <div className="product-details-container">
      <button className="back-btn" onClick={() => onNavigate("home",{refresh : true})}>
        ← Back to Products
      </button>

      <div className="details-wrapper">
        <img src={product.image} alt={product.name} />

        <div className="details-info">
          <h1>{product.name}</h1>

            {options && (
          <div className="product-options">
            {Object.entries(options)
              .filter(([_, value]) => Array.isArray(value) && value.length > 1)
              .map(([key, value]) => (
                <div key={key} className="option-group">
                  <p className="option-title">
                    {key.replace(/_/g, " ").toUpperCase()}
                  </p>

                  {value.map((item, index) => (
                    <label key={index} className="option-item">
                      <input
                        type="checkbox"
                        name={key}
                        value={item}
                        checked={selectedOptions[key] === item}
                        onChange={() => handleChange(key, item)}
                          />

                          <spam> {item} </spam>
                        </label>
                      ))}
                    </div>
                  ))}
              </div>
            )}

         

          <p className="description">{product.description}</p>

          <h2>₹{product.price}</h2>

          <p className="stock">
            {product.availability === 0
              ? "Out of Stock"
              : `In Stock (${product.availability})`}
          </p>

          <button 
            disabled={product.availability == 0}
            onClick={addToCart}
          >
            {product.availability == 0 ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
