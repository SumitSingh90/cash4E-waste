const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const connection = require("./DatabaseConnect/connection");
const { sendOtpMail } = require("./otpMiddleware");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 5000;
app.use(express.json());
app.use(cookieParser());


//multer--------------------------------------------------------------------------------------------------------------------
const multer = require("multer");

// Configure storage (local folder called "uploads")
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

app.use("/uploads", express.static("uploads"));


//---------------------------------------------------------------------------------------------------------------------------


// To parse URL-encoded bodies (from forms)
app.use(express.urlencoded({ extended: true }));

const con = connection();
// ===== Middleware =====

// 1. Serve static files from "public" folder
app.use(express.static(path.join(__dirname, "public")));

// 2. Set view engine as EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

//  Session Middleware
app.use(
  session({
    secret: "cash4ewaste-secret", 
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 30, 
    },
  })
);


// Routes
app.get("/", (req, res) => {
  res.render("index", { username: req.session.user?.username || null });
});


app.get("/our-selling",(req,res)=>{
      res.render("ourselling");
})

app.get("/about",(req,res)=>{
    res.render("about");
});


// Signup with OTP validation
app.post("/sign-up", async (req, res) => {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        // Check if the email already exists
        const [rows] = await con.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (rows.length > 0) {
            return res.status(400).json({ message: "Email already registered" });
        }

        // Insert new user
        await con.execute(
            "INSERT INTO users (email, username, password) VALUES (?, ?, ?)",
            [email, username, password] // Hash the password in production
        );

        // Start session
        req.session.user = {
            email: email,
            username: username
        };

        // Respond with message and session username
        res.redirect("/");

    } catch (err) {
        console.error("Signup error ->", err);
        res.status(500).json({ message: "Server error" });
    }
});


app.post("/login", async (req, res) => {
    console.log(req.body);
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        // Check if user exists with given credentials
        const [rows] = await con.execute(
            "SELECT * FROM users WHERE email = ? AND password = ?",
            [email, password] // In production, compare hashed passwords
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // Store user in session
        req.session.user = {
            email: rows[0].email,
            username: rows[0].username
        };


        res.redirect("/");

    } catch (err) {
        console.error("Login error ->", err);
        res.status(500).json({ message: "Server error" });
    }
});



// Middleware to check login
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.status(401).send("Unauthorized. Please login first.");
}

app.get("/sell-item",isAuthenticated,(req,res)=>{
  res.render("sell_item",{username: req.session.user?.username || null })
})


//------------------------------------------------------------------------------------------------------------------------------------------

// Example protected route
app.post("/submit-item", isAuthenticated, upload.single("image"), async (req, res) => {
  try {
    const { item_type, brand, model, age, condition, original_price, address } = req.body;

    // Image path will be in req.file
    const imagePath = req.file ? req.file.path : null;

    // Convert to numbers
    const ageNum = parseFloat(age);
    const priceNum = parseFloat(original_price);

    // Calculation functions
    function calculateResaleValue(originalPrice, age, condition) {
      const conditionFactors = {
        "dead": 0,
        "poor": 0.3,
        "good": 0.5,
        "very good": 0.7,
        "excellent": 0.9
      };
      let ageFactor = 1 - (0.1 * age);
      if (ageFactor < 0) ageFactor = 0;
      return (originalPrice * (conditionFactors[condition.toLowerCase()] || 0) * ageFactor).toFixed(2);
    }

    function calculateScrapValue(originalPrice, condition) {
      const conditionFactors = {
        "dead": 1,
        "poor": 0.8,
        "good": 0.6,
        "very good": 0.4,
        "excellent": 0.2
      };
      return (originalPrice * 0.1 * (conditionFactors[condition.toLowerCase()] || 0.5)).toFixed(2);
    }

    const resale = calculateResaleValue(priceNum, ageNum, condition);
    const scrap = calculateScrapValue(priceNum, condition);

    // Response
   res.render("order", { 
  item: {
    item_type,
    brand,
    model,
    age: ageNum,
    condition,
    original_price: priceNum,
    address,
    image: imagePath,
    resale,
    scrap,
  },
  user: req.session.user
});
  } catch (error) {
    console.error("Error in /submit-item:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});


//------------------------------------------------------------------------------------------------------------------------------------------------------


// Add order (protected route)
app.post("/order-add", isAuthenticated, async (req, res) => {
  try {
    const { item_type, brand, model, age, original_price, resale, scrap, address, image } = req.body;
    const email = req.session.user?.email;
    if (!email) return res.status(400).json({ error: "User email not found" });

    const sql = `
      INSERT INTO orders 
      (email, item, brand, model, age, original_price, resale_price, scrap_value, address, img_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await con.execute(sql, [
      email, item_type, brand, model,
      age || null, original_price || null,
      resale || null, scrap || null,
      address, image || null
    ]);

    // ✅ Redirect user to their cart instead of sending JSON
    res.redirect("/your-cart");

  } catch (err) {
    console.error("Order error ->", err);
    res.status(500).json({ error: "Server error" });
  }
});

//---------------------------------------------------------------------------------------------------------------------------

app.get("/your-cart", isAuthenticated, async (req, res) => {
  try {
    const email = req.session.user?.email;
    if (!email) return res.redirect("/login");

    const sql = "SELECT * FROM orders WHERE email = ? ORDER BY created_at DESC";
    const [orders] = await con.execute(sql, [email]);

    res.render("cart", { orders, user: req.session.user });
  } catch (err) {
    console.error("Cart fetch error ->", err);
    res.status(500).send("Server error");
  }
});





//===============================================================================================================admin=========================================================

// Show all orders for admin (no auth)
app.get("/admin/orders", async (req, res) => {
  try {
    const sql = "SELECT * FROM orders ORDER BY created_at DESC";
    const [orders] = await con.execute(sql);
    res.render("admin_orders", { orders });
  } catch (err) {
    console.error("Admin fetch orders error ->", err);
    res.status(500).send("Server error");
  }
});

// Confirm order (admin)
app.post("/admin/order-confirm/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const sql = "UPDATE orders SET status = 'confirmed' WHERE order_id = ? AND status = 'created'";
    await con.execute(sql, [id]);
    res.redirect("/admin/orders");
  } catch (err) {
    console.error("Admin confirm order error ->", err);
    res.status(500).send("Server error");
  }
});

// Cancel order (admin)
app.post("/admin/order-cancel/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const sql = "UPDATE orders SET status = 'cancelled' WHERE order_id = ? AND status = 'created'";
    await con.execute(sql, [id]);
    res.redirect("/admin/orders");
  } catch (err) {
    console.error("Admin cancel order error ->", err);
    res.status(500).send("Server error");
  }
});



// ================================================================================================================================================================
app.listen(PORT,"0.0.0.0",() => {
  console.log(`🚀 server is running at port ${PORT}`);
});
