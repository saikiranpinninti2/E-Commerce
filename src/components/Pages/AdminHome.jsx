import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./AdminHome.css";

const AdminHome = ({ onNavigate }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetchAllProducts();
  }, []);

  const fetchAllProducts = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/products");
      const data = await res.json();

      if (data.success) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error("Fetch products error", err);
    } finally {
      setLoading(false);
    }
  };

  /* OPEN DELETE MODAL */
  const openDeleteModal = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  /* CLOSE MODAL */
  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  /* CONFIRM DELETE */
  const confirmDelete = async () => {
    if (!selectedProduct) return;

    try {
     const admin = JSON.parse(localStorage.getItem("user"));

    const res = await fetch(
      `http://localhost:5000/api/products/${selectedProduct.id}?adminId=${admin.id}`,
      {
        method: "DELETE",
      }
    );


      const data = await res.json();

      if (data.success) {
        setProducts((prev) =>
          prev.filter((p) => p.id !== selectedProduct.id)
        );
        closeModal();
        toast.success("Product Deleted Successfylly")
      } else {
        toast.error("Failed to delete product");
      }
    } catch (err) {
      console.error("Delete error", err);
      toast.erroe("Server error");
    }
  };

  if (loading) return <h2 className="admin-loading">Loading products...</h2>;

  return (
    <div className="admin-home">
      <button
        className="addproduct-btn"
        onClick={() => onNavigate("addProduct",null)}
      >
        + Add Product
      </button>

      <h2>All Products</h2>

      {products.length === 0 ? (
        <p>No products found</p>
      ) : (
        <table className="admin-product-table">
          <thead>
            <tr>
              <th>Sl.No</th>
              <th>Image</th>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Parent Category</th>
              <th>Category</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product, index) => (
              <tr key={product.id}>
                <td>{index + 1}</td>

                <td>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="admin-product-img"
                  />
                </td>

                <td>{product.name}</td>
                <td>{product.description}</td>
                <td>₹{product.price}</td>

                <td>
                  {product.availability > 0 ? (
                    <span className="in-stock">{product.availability}</span>
                  ) : (
                    <span className="out-stock">Out of Stock</span>
                  )}
                </td>

                <td>{product.parent_category}</td>
                <td>{product.category}</td>
                
                <td>
                  <div className="action-btn">
                    <button
                      className="product-edit-btn"
                      onClick={() => onNavigate("addProduct", product)}
                    >
                      Edit
                    </button>
                    <span> or </span>

                  <button
                    className="product-delete-btn"
                    onClick={() => openDeleteModal(product)}
                  >
                    Delete
                  </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Delete Product</h3>
            <p>
              Are you sure you want to delete{" "}
              <b>{selectedProduct?.name}</b>?
            </p>

            <div className="modal-actions">
              <button className="modal-delete" onClick={confirmDelete}>
                Delete
              </button>
              <button className="modal-cancel" onClick={closeModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHome;
