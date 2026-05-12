require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const QRCode = require("qrcode");

const app = express();
app.use(express.json());
app.use(require("cors")());

mongoose.connect(process.env.MONGO_URI);

const User = require("./models/User");
const Siswa = require("./models/Siswa");
const auth = require("./middleware/auth");

const upload = multer({ dest: "uploads/" });

// LOGIN
app.post("/api/login", async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (!user) return res.send("User tidak ada");

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.send("Password salah");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token });
});

// DAFTAR SISWA
app.post("/api/daftar", upload.single("file"), async (req, res) => {
    const siswa = await Siswa.create({
        nama: req.body.nama,
        nisn: req.body.nisn,
        jurusan: req.body.jurusan,
        file: req.file.filename
    });

    const qr = await QRCode.toDataURL(siswa._id.toString());

    res.json({ message: "Berhasil", qr });
});

// GET DATA (ADMIN)
app.get("/api/siswa", auth, async (req, res) => {
    const data = await Siswa.find();
    res.json(data);
});

// UPDATE STATUS
app.put("/api/status/:id", auth, async (req, res) => {
    await Siswa.findByIdAndUpdate(req.params.id, {
        status: req.body.status
    });
    res.send("OK");
});

app.listen(process.env.PORT, () =>
    console.log("Server jalan...")
);