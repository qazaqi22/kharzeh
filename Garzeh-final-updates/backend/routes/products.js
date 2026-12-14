const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM products ORDER BY sort_order"
        );

        const products = rows.map((product) => ({
            id: product.id,
            name: product.name,
            ar: product.name_ar,
            price: Number(product.price),
            image: product.image,
            color: product.color,
            fabric: product.fabric,
            category: product.category,
            description: product.description,
            descriptionAr: product.description_ar,
            detail: product.detail,
            detailAr: product.detail_ar
        }));

        res.json(products);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch products"
        });
    }
});

module.exports = router;