# 🛒 FreshCart – Online Grocery Shopping Website

FreshCart is a full-stack grocery e-commerce web application that allows users to browse grocery products, register and log in, add products to their shopping cart, place orders, and view their previous orders.

The project provides a simple, user-friendly, and convenient online grocery shopping experience.

## 🚀 Features

- User Registration and Login
- Browse grocery products with images and prices
- Add products to the shopping cart
- Update product quantities
- Remove products from the cart
- Checkout with customer and delivery details
- Place grocery orders
- View previous orders
- MongoDB database integration

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Tools**
- Visual Studio Code
- Git and GitHub
- MongoDB Atlas

## 📂 Project Structure

```text
FreshCart/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── images/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── cart.html
│   ├── checkout.html
│   └── orders.html
│
├── screenshots/
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/harshitha-vanga/FreshCart-Grocery-Store.git
```

### 2. Open the Project

```bash
cd FreshCart-Grocery-Store
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder.

Add your MongoDB connection details:

```env
PORT=5050
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

**Note:** Never upload your actual `.env` file or database credentials to GitHub.

### 5. Start the Backend Server

```bash
npm run dev
```

Backend URL:

`http://127.0.0.1:5050`

### 6. Run the Frontend

Open `frontend/index.html` using the VS Code Live Server extension.

## 🗄️ Database

MongoDB is used to store:

- User information
- Grocery product details
- Shopping cart information
- Customer orders

## 📸 Application Screenshots

Screenshots of the application will be added here.

- Home Page
- Login Page
- Registration Page
- Shopping Cart
- Checkout Page
- Order Success Page
- My Orders Page

## 🎯 Project Objective

The objective of FreshCart is to develop an online grocery shopping platform that makes grocery purchasing simple and convenient through a user-friendly interface and database integration.

## 👨‍💻 GitHub Repository

**GitHub:** https://github.com/harshitha-vanga/FreshCart-Grocery-Store

## 📄 License

This project is developed for educational and internship purposes.