
require("dotenv").config();

const connectDB = require("./config/db");
const Product = require("./models/Product");

const products = [
    {
        name: "Fresh Apples",
        description: "Fresh and juicy apples, 1 kg pack.",
        price: 150,
        image: "/images/apples.jpg",
        category: "Fruits",
        stock: 20
    },
    {
        name: "Milk",
        description: "Fresh and healthy milk, 1 litre pack.",
        price: 60,
        image: "/images/milk.jpg",
        category: "Dairy",
        stock: 20
    },
    {
        name: "Tomatoes",
        description: "Fresh red tomatoes, 1 kg pack.",
        price: 40,
        image: "/images/tomatoes.jpg",
        category: "Vegetables",
        stock: 20
    },
    {
        name: "Rice",
        description: "Quality rice, 5 kg pack.",
        price: 300,
        image: "/images/rice.jpg",
        category: "Grains",
        stock: 20
    }
];

const seedProducts = async () => {
    try {
        await connectDB();

        const count = await Product.countDocuments();

        if (count === 0) {
            await Product.insertMany(products);
            console.log("Four FreshCart products added successfully!");
        } else {
            console.log(`Products already exist. Current count: ${count}`);
        }

        await Product.db.close();
        process.exit(0);

    } catch (error) {
        console.error("Error adding products:", error.message);
        process.exit(1);
    }
};

seedProducts();
