const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;


const userImages=[
  "1.png?v=1731692455854",
  "2.png?v=1731692460223",
  "3.png?v=1731692462337",
  "4.png?v=1731692464505",
  "5.png?v=1731692469455",
  "6.png?v=1731692471864",
  "7.png?v=1731692473650",
  "8.png?v=1731692475575",
  "9.png?v=1731692477545",
  "10.png?v=1731692479514",
  "11.png?v=1731692481432",
  "12.png?v=1731751841826",
  "13.png?v=1731751846052",
  "14.png?v=1731751849204",
  "15.png?v=1731751852036",
  "16.png?v=1731751860580",
  "17.png?v=1731751863666",
  "18.png?v=1731751867241",
  "19.png?v=1731751870888",
  "20.png?v=1731751873846",
  "21.png?v=1731751878501",
  "22.png?v=1731751882073"
]

// Middleware JSON
app.use(express.json());
app.use(cors({
  origin: '*', 
}));
// Konfiguracja połączenia z MongoDB
mongoose.set("strictQuery", false);
const mongoUri =
  "mongodb+srv://emilraczkiewicz:EreHJqdKTbr0OM3X@books-library.7ez5y.mongodb.net/books-library?retryWrites=true&w=majority";

mongoose
  .connect(mongoUri)
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.error("Could not connect to MongoDB:", error));

// Konfiguracja multer do przechowywania obrazów
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Katalog, gdzie będą przechowywane obrazy
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Unikalna nazwa pliku
  },
});

const upload = multer({ storage: storage });

// Udostępnianie statycznego folderu "uploads"
app.use("/uploads", express.static("uploads"));

// Definicja schematu i modelu Mongoose dla recenzji i wynalazków
const reviewSchema = new mongoose.Schema({
  reviewer: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  user_image: { type: String, required: false },
});

const inventionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  uses: { type: String, required: true },
  creator: { type: String, required: true },
  image: { type: String, required: true }, 
  date_of_invention: { type: String, required: false },
  patent_number: { type: String, required: false },
  price: { type: Number, required: true },
  weight: { type: Number, required: true },
  dimensions: { type: String, required: true },
  power_source: { type: String, required: true },
  operating_time: { type: String, required: false },
  material: { type: String, required: true },
  status: { type: Number, required: true },
  reviews: [reviewSchema],
  category: { type: String, required: true },
  target_audience: { type: String, required: true },
  admin_added: { type: Boolean, required: false },
});

const Invention = mongoose.model("Invention", inventionSchema);

// Endpoint GET /inventions - Pobiera wszystkie wynalazki
app.get("/inventions", async (req, res) => {
  try {
    const inventions = await Invention.find();
    res.json(inventions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Endpoint GET /inventions/:id - Pobiera konkretny wynalazek po ID
app.get("/inventions/:id", async (req, res) => {
  try {
    const invention = await Invention.findById(req.params.id);
    if (!invention) return res.status(404).send("Invention not found");
    res.json(invention);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Endpoint POST /inventions - Dodaje nowy wynalazek z obrazem
app.post("/inventions", upload.single("image"), async (req, res) => {
  const { name, description, uses, creator, patent_number, price, weight, dimensions, power_source, operating_time, material, status, category, target_audience } = req.body;

  // Formatowanie bieżącej daty
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const currentDate = new Date();
  const formattedDate = formatDate(currentDate);

  const newInvention = new Invention({
    name,
    description,
    uses,
    creator,
    image: req.file ? `https://oddity-emporium-api.glitch.me/uploads/${req.file.filename}` : "https://cdn.glitch.global/84010ed8-5530-433d-9828-094c0e4be366/New%20Project.webp?v=1731874203440",
    date_of_invention: formattedDate,
    patent_number,
    price,
    weight,
    dimensions,
    power_source,
    operating_time,
    material,
    status,
    reviews: [],
    category,
    target_audience,
    admin_added: true,
  });

  try {
    const savedInvention = await newInvention.save();
    res.status(201).json(savedInvention);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Endpoint POST /inventions/:id/reviews - Dodaje recenzję do wynalazku
app.post("/inventions/:id/reviews", async (req, res) => {
  const random = Math.round(Math.random() * (userImages.length-1));
  const { reviewer, rating, comment, user_image } = req.body;
  

  if (!reviewer || !rating || !comment) {
    return res.status(400).json({ message: "Reviewer, rating, and comment are required" });
  }

  try {
    const invention = await Invention.findById(req.params.id);
    if (!invention) return res.status(404).send("Invention not found");
  
    invention.reviews.push({ reviewer, rating, comment, user_image: `https://cdn.glitch.global/0091d57e-239b-42a8-bf7a-52c6de588302/${userImages[random]}`  });
    const updatedInvention = await invention.save();
    res.status(201).json(updatedInvention);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Endpoint PUT /inventions/:id - Aktualizuje wynalazek po ID
// app.put("/inventions/:id", async (req, res) => {
//   try {
//     const updatedInvention = await Invention.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true }
//     );
//     if (!updatedInvention) return res.status(404).send("Invention not found");
//     res.json(updatedInvention);
//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// });
app.put("/inventions/:id", upload.single("image"), async (req, res) => {
  try {
    // Budujemy obiekt aktualizacji
    const updates = { ...req.body };
    
    // Jeśli obraz jest przesyłany, dodaj go do aktualizacji
    if (req.file) {
      updates.image = `https://oddity-emporium-api.glitch.me/uploads/${req.file.filename}`;
    }

    // Aktualizacja w bazie danych
    const updatedInvention = await Invention.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!updatedInvention) {
      return res.status(404).send("Invention not found");
    }

    res.json(updatedInvention);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Endpoint DELETE /inventions/:id - Usuwa wynalazek po ID
app.delete("/inventions/:id", async (req, res) => {
  try {
    const deletedInvention = await Invention.findByIdAndDelete(req.params.id);
    if (!deletedInvention) return res.status(404).send("Invention not found");
    res.json(deletedInvention);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Uruchomienie serwera
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});