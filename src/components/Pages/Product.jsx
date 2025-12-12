import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from "../../api";

export default function Product(){
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    api.get(`/products/${id}`).then(res => setProduct(res.data)).catch(console.error);
  }, [id]);

  if (!product) return <div>Loading...</div>;
  return (
    <div className="product-page">
      <img src={product.images?.[0]?.image_url || '/placeholder.png'} alt={product.product_name} />
      <h2>{product.product_name}</h2>
      <p>₹{product.price}</p>
      <p>{product.description}</p>
      {/* Add Add-to-cart, wishlist, review UI here */}
    </div>
  );
}
