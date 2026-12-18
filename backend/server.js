const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();
const productsRoutes = require("./routes/products");

const shop = require('./shop');
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:3000,http://localhost:5173,http://localhost:8080,http://localhost:8081').split(',');
app.use(cors({origin: (origin, cb) => cb(null, !origin || origins.includes(origin)), credentials:true}));
app.use((req,res,next)=>{if(!['GET','HEAD','OPTIONS'].includes(req.method) && req.headers.origin && !origins.includes(req.headers.origin)) return res.status(403).json({message:'Origin not allowed'});next()});
const images = require('./images');
app.use('/uploads', express.static(images.directory, {index:false, dotfiles:'deny', setHeaders(res){res.setHeader('X-Content-Type-Options','nosniff');}}));
const json = express.json();
app.use((req,res,next)=>{
    if (['POST','PATCH'].includes(req.method) && /^\/api\/shop\/admin\/products(?:\/[^/]+)?\/?$/.test(req.path)) return next();
    json(req,res,next);
});
app.use("/api/products", productsRoutes);
app.use("/api/shop",shop.router);

app.get("/", (req, res) => {
    res.send("Backend is running successfully!");
});

async function startServer() {
    try {
        await db.query("SELECT 1");
        await shop.init();

        console.log("MySQL connected successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
    }
}

startServer();