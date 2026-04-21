# Roomie Finder 🏠

![Roomie Finder Banner](./Frontend/public/home-blue.svg) <!-- You can replace this with an actual screenshot of your app -->

Roomie Finder is a full-stack, modern web application designed to connect students searching for PGs/Rooms with property owners. Built with a sleek, glassmorphic dark theme and real-time features, it streamlines the accommodation hunting process.

## ✨ Features

- **Role-Based Access**: Distinct dashboards and capabilities for `Students` and `Property Owners`.
- **Property Management**: Owners can easily add, edit, and manage their listings (PGs, Flats, Single Rooms) with image uploads and availability toggles.
- **Advanced Search**: Students can browse properties by location, type, and rent.
- **Real-Time Live Chat**: Integrated Socket.io messaging allows students and owners to communicate instantly.
- **Premium UI/UX**: Fully responsive, dark-mode glassmorphism design with buttery-smooth `framer-motion` animations.
- **Robust Security**: Protected with JWT Authentication, bcrypt password hashing, and strict `express-validator` backend input checks.

## 🛠️ Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS (Glassmorphism & Gradients)
- Framer Motion (Animations)
- Socket.io-client (Real-time Chat)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- Socket.io (WebSockets)
- JSON Web Tokens (JWT) & bcryptjs
- Express-Validator

## 🚀 Getting Started

Follow these instructions to run the project locally on your machine.

### Prerequisites
- Node.js installed
- MongoDB running locally or a MongoDB Atlas URI

### 1. Clone the repository
```bash
git clone https://github.com/your-username/roomie-finder.git
cd roomie-finder
```

### 2. Backend Setup
```bash
cd Server
npm install
```
Create a `.env` file inside the `Server` directory with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd Frontend
npm install
npm run dev
```

The application will be running at `http://localhost:5173`.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

## 📝 License
This project is licensed under the MIT License.
