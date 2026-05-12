const mongoose = require("mongoose");

module.exports = mongoose.model("Siswa", {
    nama: String,
    nisn: String,
    jurusan: String,
    status: { type: String, default: "Menunggu" },
    file: String
});