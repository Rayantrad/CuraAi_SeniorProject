import express from "express";
import cors from "cors";
import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// CORS (same as appointment system)
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
/*app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
);*/
// =======================
// DATABASE CONNECTION
// =======================
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "curaai",
  port: 3306,
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    return;
  }
  console.log("Connected to MySQL database: curaai");
  connection.release();
});

// =======================
// SERVER START
// =======================
const PORT = 5001; // different port from appointment system
app.listen(PORT, () =>
  console.log(`Chatbot backend running on port ${PORT}`)
);
//-----------------
//Get all doctors 
//-----------------
//-----------------
// Get all doctors (with Availability nested automatically)
//-----------------
app.get("/doctors", (req, res) => {
  const sqlDoctors = `
    SELECT 
      d.DoctorID AS id,
      d.UserID,
      CONCAT(d.FirstName, ' ', d.LastName) AS name,
      dept.Name AS specialty,
      d.Specialization AS subSpecialty,
      d.YearsOfExperience AS experience,
      d.ConsultationFee AS fee,
      d.AverageRating AS rating,
      d.TotalReviews AS reviews,
      d.Email,
      d.AcceptsInsurance AS insurance_status,
      GROUP_CONCAT(DISTINCT dc.PhoneNumber SEPARATOR ', ') AS phone,          
      d.ProfilePhoto AS image,
      d.ClinicLocation AS address,
      d.Description AS description,
      d.LanguageSpoken AS language,        
      d.Gender AS gender,                 
      GROUP_CONCAT(DISTINCT u.University_Name SEPARATOR ', ') AS universities    
    FROM doctor d
    JOIN department dept ON d.DepartmentID = dept.DepartmentID
    LEFT JOIN doctor_contact dc ON d.DoctorID = dc.DoctorID
    LEFT JOIN universities_learned_in u ON d.DoctorID = u.DoctorID
    WHERE d.AvailabilityStatus = 'Enabled'
    GROUP BY d.DoctorID;
  `;

  const sqlAvailabilities = `
    SELECT 
      DoctorID,
      AvailabilityID AS availabilityId,  
      DayOfWeek AS day, 
      StartTime AS startTime, 
      EndTime AS endTime, 
      Status AS status
    FROM availability;
  `;

  // Fetch doctors and all slot configs concurrently
  db.query(sqlDoctors, (err, doctors) => {
    if (err) {
      console.error("Query Error:", err);
      return res.status(500).json({ error: err.message });
    }

    db.query(sqlAvailabilities, (err, availabilities) => {
      if (err) return res.status(500).json({ error: err.message });

      // Map matching availabilities array directly inside each doctor profile
      const mergedDoctors = doctors.map(doc => ({
        ...doc,
        availability: availabilities.filter(a => a.DoctorID === doc.id)
      }));

      res.json(mergedDoctors);
    });
  });
});

//-----------------
// Get doctor by ID (Fixed Callback parameters)
//-----------------
app.get('/doctors/:id', (req, res) => {
  const doctorId = req.params.id;

  const queries = {
    doctor: `
      SELECT 
        d.DoctorID AS id,
        d.UserID,
        CONCAT(d.FirstName, ' ', d.LastName) AS name,
        d.Specialization AS specialty,
        d.YearsOfExperience AS experience,
        d.ConsultationFee AS fee,
        d.AverageRating AS rating,
        d.TotalReviews AS totalReviews,
        d.Email,
        d.AcceptsInsurance AS insurance_status,
        d.ProfilePhoto AS image,
        d.ClinicLocation AS address,
        d.Description AS description,
        d.LanguageSpoken AS language,
        d.Gender AS gender
      FROM doctor d
      WHERE d.DoctorID = ?`,

    phone: `
      SELECT PhoneNumber AS phone
      FROM doctor_contact
      WHERE DoctorID = ?`,

    universities: `
      SELECT University_Name AS university
      FROM universities_learned_in
      WHERE DoctorID = ?`,

    avail: `
      SELECT 
        AvailabilityID AS availabilityId,  
        DayOfWeek AS day, 
        StartTime AS startTime, 
        EndTime AS endTime, 
        Status AS status
      FROM availability 
      WHERE DoctorID = ?`,

    reviews: `
      SELECT r.ReviewID, r.Rating, r.Comment, r.ReviewDate,
             p.FirstName AS patientFirstName, p.LastName AS patientLastName,
             p.ProfilePhoto
      FROM reviews r
      JOIN patient p ON r.PatientID = p.PatientID
      WHERE r.DoctorID = ?
      ORDER BY r.ReviewID DESC`
  };

  db.query(queries.doctor, [doctorId], (err, doctorResults) => {
    if (err) return res.status(500).json({ error: err.message });
    if (doctorResults.length === 0) return res.status(404).json({ message: "Doctor not found" });

    const doctor = doctorResults[0];

    db.query(queries.phone, [doctorId], (err, phoneResults) => {
      if (err) return res.status(500).json({ error: err.message });
      doctor.phone = phoneResults.map(r => r.phone);

      db.query(queries.universities, [doctorId], (err, uniResults) => {
        if (err) return res.status(500).json({ error: err.message });
        doctor.universities = uniResults.map(r => r.university);

        // FIX: Added missing parameter bindings [doctorId] and handled callback correctly
        db.query(queries.avail, [doctorId], (err, availResults) => {
          if (err) return res.status(500).json({ error: err.message });

          db.query(queries.reviews, [doctorId], (err, reviewResults) => {
            if (err) return res.status(500).json({ error: err.message });

            res.json({
              ...doctor,
              availability: availResults || [],
              reviews: reviewResults || []
            });
          });
        });
      });
    });
  });
});

//-----------------
// Get chatbot recommendations (with Availability nested)
//-----------------
app.get("/chatbot/recommend", (req, res) => {
  const { specialty } = req.query;
  
  console.log("==========================================");
  console.log("🏥 Chatbot Recommend Payload Received:", specialty);
  console.log("==========================================");

  const sqlDoctors = `
    SELECT 
      d.DoctorID AS id,
      d.UserID,
      CONCAT(d.FirstName, ' ', d.LastName) AS name,
      dept.Name AS specialty,
      d.Specialization AS subSpecialty,
      d.YearsOfExperience AS experience,
      d.ConsultationFee AS fee,
      d.AverageRating AS rating,
      d.TotalReviews AS reviews,
      d.Email,
      d.AcceptsInsurance AS insurance_status,
      GROUP_CONCAT(DISTINCT dc.PhoneNumber SEPARATOR ', ') AS phone,          
      d.ProfilePhoto AS image,
      d.ClinicLocation AS address,
      d.Description AS description,
      d.LanguageSpoken AS language,        
      d.Gender AS gender,                 
      GROUP_CONCAT(DISTINCT u.University_Name SEPARATOR ', ') AS universities    
    FROM doctor d
    JOIN department dept ON d.DepartmentID = dept.DepartmentID
    LEFT JOIN doctor_contact dc ON d.DoctorID = dc.DoctorID
    LEFT JOIN universities_learned_in u ON d.DoctorID = u.DoctorID
    WHERE LOWER(TRIM(d.Specialization)) = LOWER(TRIM(?))
      AND d.AvailabilityStatus = 'Enabled'
    GROUP BY d.DoctorID
    ORDER BY d.AverageRating DESC
    LIMIT 5;
  `;

  const sqlAvailabilities = `
    SELECT 
      DoctorID,
      AvailabilityID AS availabilityId,  
      DayOfWeek AS day, 
      StartTime AS startTime, 
      EndTime AS endTime, 
      Status AS status
    FROM availability;
  `;

  db.query(sqlDoctors, [specialty], (err, results) => {
    if (err) {
      console.error("❌ SQL ENGINE ERROR:", err);
      return res.status(500).json({ error: err.message });
    }

    db.query(sqlAvailabilities, (err, availabilities) => {
      if (err) return res.status(500).json({ error: err.message });

      const targetedDoctors = results.map(doc => ({
        ...doc,
        availability: availabilities.filter(a => a.DoctorID === doc.id)
      }));

      console.log("📊 SQL Results Returned Count:", targetedDoctors.length);

      res.json({
        success: true,
        doctors: targetedDoctors
      });
    });
  });
});