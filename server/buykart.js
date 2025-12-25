// buykart.js (replace / merge with your existing file)

require("dotenv").config();

console.log("ENV CHECK");
console.log("EMAIL_USER =", process.env.EMAIL_USER);
console.log("EMAIL_PASS =", process.env.EMAIL_PASS ? "LOADED" : "MISSING");


const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ---- MySQL Pool ----
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "161911",
  database: "ecommerce_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
const dbPromise = db.promise();

db.getConnection((err, conn) => {
  if (err) {
    console.error("MySQL connection error:", err);
  } else {
    console.log("Connected to MySQL Database!");
    if (conn) conn.release();
  }
});

// -------- Signup (always role = 'user') ----------
app.post("/api/signup", async (req, res) => {
  const { firstname, lastname, email, phone_no, username, password } = req.body;
  if (!firstname || !lastname || !email || !phone_no || !username || !password)
    return res.status(400).json({ message: "All the details are required" });

  try {
    const hashed = await bcrypt.hash(password, 10);
    await dbPromise.query(
      "INSERT INTO users (firstname,lastname,email,phoneNo,UserName,password,role) VALUES (?, ?, ?, ?, ?, ?, 'user')",
      [firstname, lastname, email, phone_no, username, hashed]
    );
    res.json({ message: "Signup successful!" });
  } catch (err) {
    if (err && err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Username already exists" });
    }
    console.error("Signup error:", err);
    res.status(500).json({ message: "Error saving user" });
  }
});

// -------- Login (returns role) ----------
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await dbPromise.query("SELECT * FROM users WHERE UserName = ?", [username]);
    if (!rows || rows.length === 0)
      return res.status(401).json({ message: "Invalid credentials" });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    // send user details (including role)
    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        username: user.username,
        email: user.email,
        phoneNo: user.phoneNo,
        role: user.role || "user",
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Database error" });
  }
});


// ---------------- GET FULL USER PROFILE ----------------
app.get("/api/user/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    const [[user]] = await dbPromise.query(
      `SELECT 
          id,
          firstname,
          lastname,
          email,
          phoneNo AS phone,
          UserName AS username,
          role
       FROM users 
       WHERE id = ?`,
      [userId]
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user });

  } catch (err) {
    console.error("Get user profile error:", err);
    res.status(500).json({ success: false });
  }
});


// -------- FORGOT PASSWORD --------
app.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;

  try {
    const [[user]] = await dbPromise.query(
      "SELECT id, email FROM users WHERE email = ?",
      [email]
    );

    if (!user) {
      return res.status(404).json({ message: "Email not registered" });
    }

    // Create reset token (valid 15 mins)
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "15m" }
    );

    const resetLink = `http://localhost:3000/reset-password/${token}`;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Reset Your Password",
      html: `
        <p>You requested a password reset.</p>
        <a href="${resetLink}">Click here to reset password</a>
        <p>This link expires in 15 minutes.</p>
      `,
    });

    res.json({ message: "Reset link sent to your email" });

  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- RESET PASSWORD --------
app.post("/api/reset-password/:token", async (req, res) => {
  const { password } = req.body;
  const { token } = req.params;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_secret_key"
    );

    const hashedPassword = await bcrypt.hash(password, 10);

    await dbPromise.query(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashedPassword, decoded.userId]
    );

    res.json({ message: "Password reset successful" });

  } catch (err) {
    console.error("Reset password error:", err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
});


// -------- CHANGE PASSWORD --------
app.put("/api/change-password", async (req, res) => {
  const { userId, oldPassword, newPassword } = req.body;

  if (!userId || !oldPassword || !newPassword) {
    return res.json({ success: false, message: "All fields required" });
  }

  try {
    const [[user]] = await dbPromise.query(
      "SELECT password FROM users WHERE id = ?",
      [userId]
    );

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    // Verify old password
    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return res.json({ success: false, message: "Current password is incorrect" });
    }

    // Hash new password
    const hashed = await bcrypt.hash(newPassword, 10);

    // Update password
    await dbPromise.query(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashed, userId]
    );

    res.json({ success: true, message: "Password updated successfully" });

  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// ---------------- UPDATE USER PROFILE ----------------
app.put("/api/user/update/:id", async (req, res) => {
  const userId = req.params.id;
  const { firstname, lastname, username, email, phone } = req.body;

  try {
    await dbPromise.query(
      `UPDATE users 
       SET firstname = ?, lastname = ?, UserName = ?, email = ?, phoneNo = ?
       WHERE id = ?`,
      [firstname, lastname, username, email, phone, userId]
    );

    res.json({ success: true, message: "Profile updated successfully" });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ success: false, error: err });
  }
});


// -------- Helper: verify admin by id ----------
async function isAdminById(adminId) {
  if (!adminId) return false;
  try {
    const [rows] = await dbPromise.query("SELECT role FROM users WHERE id = ?", [adminId]);
    if (!rows || rows.length === 0) return false;
    return rows[0].role === "admin";
  } catch (err) {
    console.error("isAdminById error:", err);
    return false;
  }
}

// -------- GET all users (admin only) ----------
app.get("/api/users", async (req, res) => {
  // Expect adminId in query params (e.g., /api/users?adminId=1)
  const adminId = req.query.adminId;
  try {
    const ok = await isAdminById(adminId);
    if (!ok) return res.status(403).json({ message: "Forbidden: admin only" });

    const [rows] = await dbPromise.query("SELECT id, firstname, lastname, email, UserName AS username, phoneNo, role FROM users");
    res.json({ success: true, users: rows });
  } catch (err) {
    console.error("GET /api/users error:", err);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// -------- Update role (admin only) ----------
app.put("/api/update-role", async (req, res) => {
  const { adminId, userId, newRole } = req.body;
  const validRoles = ["admin", "user", "delivery"];

  if (!adminId) return res.status(400).json({ message: "adminId required" });
  if (!userId) return res.status(400).json({ message: "userId required" });
  if (!newRole || !validRoles.includes(newRole)) return res.status(400).json({ message: "Invalid newRole" });

  try {
    const ok = await isAdminById(adminId);
    if (!ok) return res.status(403).json({ message: "Forbidden: admin only" });

    await dbPromise.query("UPDATE users SET role = ? WHERE id = ?", [newRole, userId]);
    res.json({ success: true, message: "Role updated successfully" });
  } catch (err) {
    console.error("PUT /api/update-role error:", err);
    res.status(500).json({ message: "Error updating role" });
  }
});

// Add user by Admin
app.post("/api/add-user", async (req, res) => {
  try {
    let {
      firstname,
      lastname,
      username,
      email,
      phoneNo,
      password,
      role
    } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users
      (firstname, lastname, username, email, phoneNo, password, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [firstname, lastname, username, email, phoneNo, hashedPassword, role],
      (err) => {
        if (err) {
          console.error(err);
          return res.json({ success: false, message: "Database error" });
        }

        res.json({ success: true, message: "User added successfully" });
      }
    );

  } catch (error) {
    console.error("Add User Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});



// Add product (admin only)
app.post("/api/products", async (req, res) => {
  const { adminId, name, description, price, image, category, parentCategory} = req.body;

  // Check admin
  const isAdmin = await isAdminById(adminId);
  if (!isAdmin) {
    return res.status(403).json({ message: "Only admin can add products" });
  }

  try {
    await dbPromise.query(
      "INSERT INTO products (name, description, price, image, category,parent_category) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description, price, image, category,parentCategory]
    );
    res.json({ success: true, message: "Product added successfully" });
  } catch (err) {
    console.error("Product insert error:", err);
    res.status(500).json({ message: "Database error while adding product" });
  }
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await dbPromise.query("SELECT * FROM products ORDER BY id DESC");
    res.json({ success: true, products: rows });
  } catch (err) {
    console.error("Fetch products error:", err);
    res.status(500).json({ message: "Error fetching products" });
  }
});

app.get("/api/parent-categories", async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      "SELECT DISTINCT parent_category FROM products WHERE parent_category IS NOT NULL"
    );

    res.json({ success: true, parents: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error fetching parent categories" });
  }
});

app.get("/api/sub-categories/:parent", async (req, res) => {
  const parent = req.params.parent;

  try {
    const [rows] = await dbPromise.query(
      "SELECT DISTINCT category FROM products WHERE parent_category = ?",
      [parent]
    );

    res.json({ success: true, sub: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error fetching subcategories" });
  }
});

// UPDATE PRODUCT (admin only)
app.put("/api/products/:id", async (req, res) => {
  const productId = req.params.id;
  const { adminId, name, description, price, availability, image, category, parentCategory } = req.body;

  const isAdmin = await isAdminById(adminId);
  if (!isAdmin) {
    return res.status(403).json({ message: "Admin only" });
  }

  try {
    await dbPromise.query(
      `UPDATE products 
       SET name=?, description=?, price=?, availability=?, image=?, category=?, parent_category=?
       WHERE id=?`,
      [name, description, price, availability, image, category, parentCategory, productId]
    );

    res.json({ success: true, message: "Product updated successfully" });
  } catch (err) {
    console.error("Update product error:", err);
    res.status(500).json({ success: false });
  }
});


// -------- DELETE PRODUCT (ADMIN ONLY) --------
app.delete("/api/products/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    const adminId = req.query.adminId; // admin id from frontend

    // check admin
    const ok = await isAdminById(adminId);
    if (!ok) {
      return res.status(403).json({
        success: false,
        message: "Admin access only"
      });
    }

    // delete product
    const [result] = await dbPromise.query(
      "DELETE FROM products WHERE id = ?",
      [productId]
    );

    if (result.affectedRows === 0) {
      return res.json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});



//Full details of particular product
// Get single product details
app.get("/api/products/:id", async (req, res) => {
  try {
    const [[product]] = await dbPromise.query(
      "SELECT * FROM products WHERE id = ?",
      [req.params.id]
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});



// ---------------- CART API ----------------

// Add to Cart (increments qty automatically)
app.post("/api/cart/add", async (req, res) => {
  const { user_id, product_id, quantity } = req.body;

  // Safety fallback
  const qty = Number(quantity) || 1;

  try {
    /* 1.Get product stock */
    const [productRows] = await dbPromise.query(
      "SELECT availability FROM products WHERE id = ?",
      [product_id]
    );

    if (productRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    const stock = productRows[0].availability;

    if (stock <= 0) {
      return res.json({
        success: false,
        message: "Product out of stock"
      });
    }

    /* 2.Check if item already in cart */
    const [cartRows] = await dbPromise.query(
      "SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?",
      [user_id, product_id]
    );

    // 3.If item exists → validate total quantity
    if (cartRows.length > 0) {
      const existingQty = cartRows[0].quantity;
      const newQty = existingQty + qty;

      if (newQty > stock) {
        return res.json({
          success: false,
          message: `Only ${stock - existingQty} item(s) left in stock and cart quantity exceded`
        });
      }

      await dbPromise.query(
        "UPDATE cart SET quantity = ? WHERE id = ?",
        [newQty, cartRows[0].id]
      );

      return res.json({
        success: true,
        message: "Cart quantity updated"
      });
    }

    await dbPromise.query(
      "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
      [user_id, product_id, qty]
    );

    res.json({
      success: true,
      message: "Added to cart"
    });

  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ success: false });
  }
});


// ---------------- CART: UPDATE QUANTITY ----------------
app.put("/api/cart/update", async (req, res) => {
  const { id, quantity } = req.body;

  if (quantity < 1) {
    return res.json({ success: false, message: "Quantity must be >= 1" });
  }

  try {
    await dbPromise.query(
      "UPDATE cart SET quantity = ? WHERE id = ?",
      [quantity, id]
    );

    res.json({ success: true, message: "Quantity updated" });
  } catch (err) {
    console.error("Quantity update error:", err);
    res.status(500).json({ success: false });
  }
});


// Get user cart
app.get("/api/cart/:user_id", async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      `SELECT 
            c.id,
            c.product_id,
            c.quantity,
            p.name,
            p.price,
            p.availability,
            p.image,
            p.category,
            p.parent_category
          FROM cart c
          JOIN products p ON c.product_id = p.id
          WHERE c.user_id = ?`,
      [req.params.user_id]
    );

    res.json({ success: true, cart: rows });
  } catch (err) {
    console.error("Fetch cart error:", err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});

// Remove from cart
app.delete("/api/cart/remove/:id", async (req, res) => {
  try {
    await dbPromise.query("DELETE FROM cart WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Removed from cart" });
  } catch (err) {
    console.error("Remove cart error:", err);
    res.status(500).json({ success: false });
  }
});

// Update cart quantity
app.put("/api/cart/update", async (req, res) => {
  const { id, quantity } = req.body;

  if (quantity < 1)
    return res.status(400).json({ success: false, message: "Quantity must be >= 1" });

  try {
    await dbPromise.query(
      "UPDATE cart SET quantity = ? WHERE id = ?",
      [quantity, id]
    );

    res.json({ success: true, message: "Quantity updated" });
  } catch (err) {
    console.error("Update qty error:", err);
    res.status(500).json({ success: false });
  }
});


// ---------------- WISHLIST API ----------------

// Add to wishlist (prevents duplicates)
app.post("/api/wishlist/add", async (req, res) => {
  const { user_id, product_id } = req.body;

  try {
    // 1. Check if exists
    const [rows] = await dbPromise.query(
      "SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?",
      [user_id, product_id]
    );

    if (rows.length > 0) {
      return res.json({
        success: false,
        message: "Item already in wishlist"
      });
    }

    // 2. Insert only if not already added
    await dbPromise.query(
      "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)",
      [user_id, product_id]
    );

    res.json({ success: true, message: "Added to wishlist" });

  } catch (err) {
    console.error("Wishlist add error:", err);
    res.status(500).json({ success: false });
  }
});


// Get wishlist
app.get("/api/wishlist/:user_id", async (req, res) => {
  try {
    const [rows] = await dbPromise.query(
      `SELECT 
         w.id AS wishlist_id,
         w.product_id,
         p.name,
         p.price,
         p.availability,
         p.image
       FROM wishlist w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = ?`,
      [req.params.user_id]
    );

    res.json({ success: true, wishlist: rows });
  } catch (err) {
    console.error("Fetch wishlist error:", err);
    res.status(500).json({ success: false });
  }
});


// Remove wishlist item
app.delete("/api/wishlist/remove/:id", async (req, res) => {
  try {
    await dbPromise.query("DELETE FROM wishlist WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Removed from wishlist" });
  } catch (err) {
    console.error("Remove wishlist error:", err);
    res.status(500).json({ success: false });
  }
});

// ---------- ADDRESSES ----------
app.get("/api/addresses/:user_id", async (req, res) => {
  try {
    const [rows] = await dbPromise.query("SELECT * FROM addresses WHERE user_id = ?", [req.params.user_id]);
    res.json({ success: true, addresses: rows });
  } catch (err) {
    console.error("Get addresses error:", err);
    res.status(500).json({ success: false });
  }
});

app.post("/api/address/add", async (req, res) => {
  try {
    const { user_id, name, phone, address_line, pincode } = req.body;
    await dbPromise.query(
      "INSERT INTO addresses (user_id, name, phone, address_line, pincode) VALUES (?, ?, ?, ?, ?)",
      [user_id, name, phone, address_line, pincode]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Add address error:", err);
    res.status(500).json({ success: false });
  }
});

// ---------- ORDERS (create, list, details, update status) ----------
app.post("/api/orders/create", async (req, res) => {
  const conn = await dbPromise.getConnection();

  try {
    const { user_id, items, total_amount, payment_method, address_id } = req.body;

    await conn.beginTransaction();

    // Create order
    const [orderResult] = await conn.query(
      "INSERT INTO orders (user_id, total_amount, payment_method, address_id) VALUES (?, ?, ?, ?)",
      [user_id, total_amount, payment_method, address_id]
    );

    const order_id = orderResult.insertId;

    // Insert order items + update availability
 for (let item of items) {
  // Insert order item
  await conn.query(
    "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
    [order_id, item.product_id, item.quantity, item.price]
  );

  // Get product name + availability
  const [[product]] = await conn.query(
    "SELECT name, availability FROM products WHERE id = ?",
    [item.product_id]
  );

  if (!product || product.availability < item.quantity) {
    throw new Error(`Insufficient stock for ${product?.name || "this product"}`);
  }

  // Reduce availability
  await conn.query(
    "UPDATE products SET availability = availability - ? WHERE id = ?",
    [item.quantity, item.product_id]
  );
}


    // Remove ordered items from cart
    const productIds = items.map(i => i.product_id);
    if (productIds.length > 0) {
      const placeholders = productIds.map(() => "?").join(",");
      await conn.query(
        `DELETE FROM cart WHERE user_id = ? AND product_id IN (${placeholders})`,
        [user_id, ...productIds]
      );
    }

    await conn.commit();

    res.json({ success: true, order_id });

  } catch (err) {
    await conn.rollback();
    console.error("Create order error:", err.message);

    res.status(500).json({
      success: false,
      message: err.message || "Order failed"
    });
  } finally {
    conn.release();
  }
});

app.get("/api/orders/:user_id", async (req, res) => {
  try {
    const [orders] = await dbPromise.query("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [req.params.user_id]);
    for (let order of orders) {
      const [items] = await dbPromise.query(
        `SELECT oi.*, p.name, p.image
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }
    res.json({ success: true, orders });
  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ success: false });
  }
});

app.get("/api/order/details/:order_id", async (req, res) => {
  try {
    const [[order]] = await dbPromise.query("SELECT * FROM orders WHERE id = ?", [req.params.order_id]);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const [items] = await dbPromise.query(
      `SELECT oi.*, p.name, p.image,p.description, p.category
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [req.params.order_id]
    );

    res.json({ success: true, order: { ...order, items } });
  } catch (err) {
    console.error("Order details error:", err);
    res.status(500).json({ success: false });
  }
});

// Update order status (admin)
app.put("/api/orders/update-status", async (req, res) => {
  try {
    const { order_id, status } = req.body;
    await dbPromise.query("UPDATE orders SET status = ? WHERE id = ?", [status, order_id]);
    res.json({ success: true });
  } catch (err) {
    console.error("Update order status error:", err);
    res.status(500).json({ success: false });
  }
});

// ADMIN: GET ALL ORDERS WITH ITEMS
app.get("/api/admin/orders", async (req, res) => {
  try {
    const adminId = req.query.adminId;

    // check admin
    const ok = await isAdminById(adminId);
    if (!ok) {
      return res.status(403).json({ success: false, message: "Admin only" });
    }

    // get all orders
    const [orders] = await dbPromise.query(`
      SELECT 
        o.id,
        o.user_id,
        o.total_amount,
        o.status,
        o.payment_method,
        o.created_at,
        u.firstname,
        u.lastname,
        u.email
      FROM orders o
      JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
    `);

    // attach items for each order
    for (let order of orders) {
      const [items] = await dbPromise.query(`
        SELECT 
          oi.product_id,
          oi.quantity,
          oi.price,
          p.name,
          p.image
        FROM order_items oi
        JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ?
      `, [order.id]);

      order.items = items;
    }

    res.json({ success: true, orders });

  } catch (err) {
    console.error("Admin orders error:", err);
    res.status(500).json({ success: false });
  }
});



//Address update

app.post("/api/address/add", async (req, res) => {
  const { user_id, name, phone, address_line, pincode } = req.body;

  await dbPromise.query(
    `INSERT INTO addresses 
     (user_id, name, phone, address_line, pincode)
     VALUES (?, ?, ?, ?, ?)`,
    [user_id, name, phone, address_line, pincode]
  );

  res.json({ success: true });
});

app.put("/api/address/update/:id", async (req, res) => {
  const id = req.params.id;
  const { name, phone, address_line, pincode } = req.body;

  await dbPromise.query(
    `UPDATE addresses 
     SET name=?, phone=?, address_line=?, pincode=? 
     WHERE id=?`,
    [name, phone, address_line, pincode, id]
  );

  res.json({ success: true });
});

app.get("/api/addresses/:user_id", async (req, res) => {
  const { user_id } = req.params;

  const [rows] = await dbPromise.query(
    "SELECT * FROM addresses WHERE user_id = ?",
    [user_id]
  );

  res.json({ success: true, addresses: rows });
});

//Detele address
app.delete("/api/address/delete/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await dbPromise.query("DELETE FROM addresses WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to delete address" });
  }
});

// Delivery Agent

app.get("/api/delivery/orders", async (req, res) => {
  try {
    const [orders] = await dbPromise.query(`
      SELECT 
        o.id, 
        o.user_id,
        o.status,
        o.payment_method,
        o.created_at,
        o.updated_at,
        u.firstname, 
        u.lastname,
        a.phone, 
        a.address_line, 
        a.pincode
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN addresses a ON a.id = o.address_id
      ORDER BY o.created_at DESC
    `);

    res.json({ success: true, orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});


//update delivery status
app.put("/api/delivery/update-status", async (req, res) => {
  const { order_id, status } = req.body;

  try {
    await dbPromise.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, order_id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});


// START SERVER
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
