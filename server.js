const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// 1. الاتصال بقاعدة البيانات
mongoose
  .connect(process.env.MONGO_URI)
  .then(() =>
    console.log("تم الاتصال بقاعدة بيانات تَذْكِرَة على Atlas بنجاح!"),
  )
  .catch((err) => console.log("حصل مشكلة في الاتصال بقاعدة البيانات:", err));

// 2. تصميم الهيكل الشامل لليوم
const daySchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true },
  prayers: {
    fajr: {
      fard: { type: Boolean, default: false },
      sunnah: { type: Boolean, default: false },
    },
    dhuhr: {
      fard: { type: Boolean, default: false },
      sunnah: { type: Boolean, default: false },
    },
    asr: {
      fard: { type: Boolean, default: false },
      sunnah: { type: Boolean, default: false },
    },
    maghrib: {
      fard: { type: Boolean, default: false },
      sunnah: { type: Boolean, default: false },
    },
    isha: {
      fard: { type: Boolean, default: false },
      sunnah: { type: Boolean, default: false },
    },
  },
  waterCups: { type: Number, default: 0 },
  azkar: {
    morning: { type: Boolean, default: false },
    evening: { type: Boolean, default: false },
    sleep: { type: Boolean, default: false },
    duha: { type: Boolean, default: false },
    quran: { type: Boolean, default: false },
    qiyam: { type: Boolean, default: false },
    sadaqah: { type: Boolean, default: false },
    zikrToday: { type: String, default: "" },
    duaaToday: { type: String, default: "" },
  },
  tasks: [
    {
      title: String,
      isCompleted: { type: Boolean, default: false },
      category: String,
    },
  ],
});

const Day = mongoose.model("Day", daySchema);

// 3. مسار جلب البيانات
app.get("/api/days/:date", async (req, res) => {
  try {
    const date = req.params.date;
    let dayData = await Day.findOne({ date: date });

    if (!dayData) {
      return res.json({
        date: date,
        prayers: {},
        azkar: {},
        tasks: [],
        waterCups: 0,
      });
    }
    res.json(dayData);
  } catch (error) {
    res.status(500).json({ message: "Error", error });
  }
});

// 4. مسار حفظ البيانات (تم إضافة tasks هنا عشان يستقبلها ويحفظها)
app.post("/api/days", async (req, res) => {
  try {
    const { date, prayers, waterCups, azkar, tasks } = req.body;

    const updatedDay = await Day.findOneAndUpdate(
      { date: date },
      { prayers, waterCups, azkar, tasks },
      { new: true, upsert: true },
    );

    res.json(updatedDay);
  } catch (error) {
    res.status(500).json({ message: "Error", error });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`السيرفر شغال على بورت: ${PORT}`);
});
