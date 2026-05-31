import express from "express";
import cors from "cors";
import mysql from "mysql2";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import crypto from "crypto";
import dns from "dns";
import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });


dotenv.config();

const app = express();
app.use(express.json());

// Enable CORS
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    methods: ["GET", "POST", "PATCH","PUT", "DELETE"],
    credentials: true,
  })
);


// Create connection
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "curaai",
  port: 3306,
});

// Test connection
db.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    return;
  }
  console.log("Connected to MySQL database: curaai");
  connection.release();
});


const PORT = 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));


// fetching all doctors details
app.get("/doctors", (req, res) => {
  const sql = `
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
    d.AcceptsInsurance AS insurance_status,
    GROUP_CONCAT(dc.PhoneNumber SEPARATOR ', ') AS phone,          
    d.ProfilePhoto AS image,
    d.ClinicLocation AS address,
    d.Description AS description,
    d.LanguageSpoken AS language,        
    d.Gender AS gender,                 
    GROUP_CONCAT(u.University_Name SEPARATOR ', ') AS universities    
FROM doctor d
JOIN department dept ON d.DepartmentID = dept.DepartmentID
LEFT JOIN doctor_contact dc ON d.DoctorID = dc.DoctorID
LEFT JOIN  universities_learned_in u ON d.DoctorID = u.DoctorID
WHERE d.AvailabilityStatus = 'Enabled'
GROUP BY d.DoctorID;
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Query Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});


// GET: Single Doctor Full Profile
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
      FROM  universities_learned_in
      WHERE DoctorID = ?`,

    avail: `
      SELECT 
        AvailabilityID,  
        DayOfWeek AS day, 
        StartTime AS startTime, 
        EndTime AS endTime, 
        Status AS status
      FROM availability 
      WHERE DoctorID = ?`,

    reviews: `
      SELECT r.ReviewID, r.Rating, r.Comment, r.ReviewDate, r.ReviewDate,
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
      doctor.phone = phoneResults.map(r => r.phone); // multiple phones

      db.query(queries.universities, [doctorId], (err, uniResults) => {
        if (err) return res.status(500).json({ error: err.message });
        doctor.universities = uniResults.map(r => r.university); // multiple universities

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

// PUT: Update Doctor Profile (Node.js/Express)
// app.put('/doctors/:id', upload.single("ProfilePhoto"), (req, res) => {
//   const doctorId = req.params.id;
//   const data = req.body;

//   // Handle Photo: If a new file is uploaded, use it. Otherwise, use existing path.
//   const photoPath = req.file ? `/uploads/${req.file.filename}` : data.ProfilePhoto;

//   const updateDoctorQuery = `
//     UPDATE doctor SET 
//       FirstName = ?, LastName = ?, Specialization = ?, YearsOfExperience = ?, 
//       ConsultationFee = ?, ClinicLocation = ?, Description = ?, 
//       LanguageSpoken = ?, Gender = ?, AcceptsInsurance = ?, Email = ?,
//       ProfilePhoto = ?
//     WHERE DoctorID = ?`;

//   const doctorValues = [
//     data.FirstName, data.LastName, data.Specialization, data.YearsOfExperience,
//     data.ConsultationFee, data.ClinicLocation, data.Description,
//     data.LanguageSpoken, data.Gender, data.AcceptsInsurance, data.Email,
//     photoPath, doctorId
//   ];

//   db.query(updateDoctorQuery, doctorValues, (err) => {
//     if (err) return res.status(500).json({ error: "Update Doctor Error" });

//     // Sync Phone Numbers
//     const phoneNumbers = data.PhoneNumber ? data.PhoneNumber.split(',').map(n => n.trim()).filter(n => n !== "") : [];
//     db.query(`DELETE FROM doctor_contact WHERE DoctorID = ?`, [doctorId], (errDelPhone) => {
      
//       const insertPhones = (callback) => {
//         if (phoneNumbers.length > 0) {
//           const values = phoneNumbers.map(num => [doctorId, num]);
//           db.query(`INSERT INTO doctor_contact (DoctorID, PhoneNumber) VALUES ?`, [values], callback);
//         } else { callback(null); }
//       };

//       insertPhones((errInsPhone) => {
//         // Sync Universities
//         const uniList = data.Universities ? data.Universities.split(',').map(u => u.trim()).filter(u => u !== "") : [];
//         db.query(`DELETE FROM universities_learned_in WHERE DoctorID = ?`, [doctorId], (errDelUni) => {
          
//           if (uniList.length > 0) {
//             const values = uniList.map(uni => [doctorId, uni]);
//             db.query(`INSERT INTO universities_learned_in (DoctorID, University_Name) VALUES ?`, [values], (errInsUni) => {
//               res.json({ success: true, message: "Doctor profile updated!" });
//             });
//           } else {
//             res.json({ success: true, message: "Doctor profile updated!" });
//           }
//         });
//       });
//     });
//   });
// });
app.put('/doctors/:id', upload.single("DoctorPhoto"), (req, res) => {
  const doctorId = req.params.id;
  const data = req.body; // Contains FirstName, LastName, PhoneNumber, etc.
  
  // Logic: New file path OR existing image string from data.image
  const photoPath = req.file ? `/uploads/${req.file.filename}` : data.image;

  const updateDoctorQuery = `
    UPDATE doctor SET 
      FirstName = ?, LastName = ?, Specialization = ?, YearsOfExperience = ?, 
      ConsultationFee = ?, ClinicLocation = ?, Description = ?, 
      LanguageSpoken = ?, Gender = ?, AcceptsInsurance = ?, Email = ?,
      ProfilePhoto = ?
    WHERE DoctorID = ?`;

  const doctorValues = [
    data.FirstName, data.LastName, data.Specialization, data.YearsOfExperience,
    data.ConsultationFee, data.ClinicLocation, data.Description,
    data.LanguageSpoken, data.Gender, data.AcceptsInsurance, data.Email,
    photoPath, doctorId
  ];

  db.query(updateDoctorQuery, doctorValues, (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });

    // Sync Phones
    const phoneList = data.PhoneNumber ? data.PhoneNumber.split(',') : [];
    db.query(`DELETE FROM doctor_contact WHERE DoctorID = ?`, [doctorId], () => {
      if (phoneList.length > 0) {
        const pValues = phoneList.map(p => [doctorId, p]);
        db.query(`INSERT INTO doctor_contact (DoctorID, PhoneNumber) VALUES ?`, [pValues]);
      }
    });

    // Sync Unis
    const uniList = data.Universities ? data.Universities.split(',') : [];
    db.query(`DELETE FROM universities_learned_in WHERE DoctorID = ?`, [doctorId], () => {
      if (uniList.length > 0) {
        const uValues = uniList.map(u => [doctorId, u]);
        db.query(`INSERT INTO universities_learned_in (DoctorID, University_Name) VALUES ?`, [uValues]);
      }
      res.json({ success: true });
    });
  });
});
// POST: Add a Review with Validation
app.post('/reviews', (req, res) => {
  const { doctorId, patientId, rating, comment } = req.body;

  // 1. Check if patient has a COMPLETED appointment with this doctor
  const checkAppointmentQuery = `
    SELECT * FROM appointment
    WHERE PatientID = ? AND DoctorID = ? AND LOWER(Status) = 'completed'
    LIMIT 1
  `;

  db.query(checkAppointmentQuery, [patientId, doctorId], (err, appointments) => {
    if (err) return res.status(500).json({ error: "Validation check failed" });

    if (appointments.length === 0) {
      return res.status(403).json({
        error: "You can only review doctors after completing a scheduled appointment."
      });
    }

    // 2. If valid, Insert Review with current timestamp
    const insertQuery = "INSERT INTO reviews (DoctorID, PatientID, Rating, Comment, ReviewDate) VALUES (?, ?, ?, ?, NOW())";

    db.query(insertQuery, [doctorId, patientId, rating, comment], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to post review" });
      }

      // 3. Update Doctor's average rating
      const updateRatingQuery = `
  UPDATE doctor 
  SET 
    AverageRating = (SELECT AVG(Rating) FROM reviews WHERE DoctorID = ?),
    TotalReviews = (SELECT COUNT(*) FROM reviews WHERE DoctorID = ?)
  WHERE DoctorID = ?
`;


      db.query(updateRatingQuery, [doctorId, doctorId, doctorId], (err) => {
        if (err) console.error("Rating update failed", err);
        res.status(201).json({ message: "Review saved and doctor rating updated!" });
      });
    });
  });

});

// Check if patient has at least one completed appointment with this doctor 
app.get('/appointments/check-eligibility', (req, res) => {
  const { doctorId, patientId } = req.query;

  const query = `
      SELECT COUNT(*) as count 
      FROM appointment
      WHERE DoctorID = ? AND PatientID = ? AND Status = 'Completed'
      LIMIT 1
`;


  db.query(query, [doctorId, patientId], (err, results) => {
    if (err) {
      console.error("Eligibility check failed:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ eligible: results[0].count > 0 });
  });

});



// POST: Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = `
    SELECT 
      u.UserID, u.Username, u.Email, u.Role, u.verified, 
      u.AccountStatus, -- The Global Block/Unblock switch
      p.PatientID,
      d.DoctorID AS DoctorID,
      d.AvailabilityStatus -- The Doctor-specific Enable/Disable switch
    FROM users u
    LEFT JOIN patient p ON u.UserID = p.UserID
    LEFT JOIN doctor d ON u.UserID = d.UserID
    WHERE u.Email = ? AND u.PasswordHash = ? 
    LIMIT 1
  `;

  db.query(sql, [email, password], (err, results) => {
    if (err) {
      console.error("Query Error:", err);
      return res.status(500).json({ error: "Server error" });
    }

    if (results.length === 0) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const user = results[0];

    // 1. GLOBAL ACCOUNT STATUS CHECK (Block/Unblock)
    // This applies to both Doctors and Patients
    if (user.AccountStatus === 'Blocked') {
      return res.json({
        success: false,
        message: "Your account has been suspended by administration. Please contact support."
      });
    }

    // 2. EMAIL VERIFICATION CHECK
    if (user.verified === 0) {
      return res.json({
        success: false,
        message: "Please check your email and verify your account before logging in."
      });
    }

    // 3. DOCTOR-SPECIFIC STATUS (Optional Login Logic)
    // Usually, we allow Doctors to login even if 'Disabled' so they can see history, 
    // but if you want to block them entirely when Disabled, use this:
    /*
    if (user.Role === 'Doctor' && user.AvailabilityStatus === 'Disabled') {
       return res.json({ success: false, message: "Your professional profile is currently inactive." });
    }
    */

    // If all checks pass
    res.json({ success: true, user });
  });
});

//signUp
const ngrokUrl = "https://illegibly-tamasic-mimi.ngrok-free.dev";

app.post("/signup", (req, res) => {
  const { username, email, password } = req.body;
  const role = "Patient";

  // 1. DATABASE CHECK
  const checkUserSql = "SELECT * FROM users WHERE Username = ? OR Email = ?";
  db.query(checkUserSql, [username, email], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "Server error" });

    if (results.length > 0) {
      const existingUser = results.find(u => u.Username === username);
      if (existingUser) return res.json({ success: false, message: "Username already taken." });
      return res.json({ success: false, message: "This email is already registered." });
    }

    // 2. DNS CHECK (Nesting starts here)
    const domain = email.split('@')[1];
    dns.resolveMx(domain, (dnsErr, mxRecords) => {
      if (dnsErr || !mxRecords || mxRecords.length === 0) {
        return res.json({
          success: false,
          message: "The email domain does not exist. Please use a real email."
        });
      }

      // 3. PREPARE EMAIL & TOKEN
      const token = crypto.randomBytes(32).toString("hex");
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS
        }
      });

      const verifyUrl = `${ngrokUrl}/verify/${token}?bypass=true`;
      const mailOptions = {
        from: `"CuraAI Support" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: "Confirm your CuraAI Account",
        html: `
          <div style="background-color: #f8fafc; padding: 50px 20px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 32px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.03); border: 1px solid #f1f5f9;">
              
              <div style="height: 8px; background-color: #34d399;"></div>
      
              <div style="padding: 40px;">
                <h1 style="color: #111816; font-size: 28px; font-weight: 900; letter-spacing: -1px; text-transform: uppercase; margin-bottom: 16px;">
                  Welcome to <span style="color: #34d399;">CuraAI</span>
                </h1>
                
                <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
                  Thank you for joining our healthcare platform. To activate your secure dashboard and access the AI pre-diagnosis tools, please verify your email address.
                </p>
      
                <div style="text-align: center; margin: 40px 0;">
                  <a href="${verifyUrl}" 
                     style="background-color: #111816; color: #34d399; padding: 20px 40px; text-decoration: none; border-radius: 16px; font-weight: 900; font-size: 14px; text-transform: uppercase; letter-spacing: 0.2em; display: inline-block; box-shadow: 0 10px 20px rgba(52, 211, 153, 0.1);">
                    Verify My Account
                  </a>
                </div>
              
      
                <p style="font-size: 12px; color: #94a3b8; margin-bottom: 8px;">
                  If the button doesn't work, copy and paste this link:
                </p>
                <a href="${verifyUrl}" style="color: #34d399; font-size: 12px; text-decoration: underline; word-break: break-all;">
                  ${verifyUrl}
                </a>
      
                <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 40px 0;">
                <p style="font-size: 11px; color: #cbd5e1; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
                  © 2026 CuraAI System • Secure Medical Infrastructure
                </p>
              </div>
            </div>
          </div>
        `
      };

      // 4. SEND MAIL
      console.log("Attempting to send from:", process.env.GMAIL_USER);
      console.log("Sending to:", email);

      transporter.sendMail(mailOptions, (mailErr, info) => {
        if (mailErr) {
          console.log("Detailed Mail Error:", mailErr); // This will tell us the EXACT reason
          return res.status(400).json({ success: false, message: "Email delivery failed." });
        }
        console.log("Email sent successfully:", info.response);


        // 5. INSERT INTO DB
        const insertSql = `
          INSERT INTO users (Username, Email, PasswordHash, Role, verified, verificationToken)
          VALUES (?, ?, ?, ?, 0, ?)
        `;
        db.query(insertSql, [username, email, password, role, token], (dbErr, result) => {
          if (dbErr) return res.status(500).json({ success: false, message: "Database error" });

          const newUserId = result.insertId;

          // 6. CREATE PATIENT RECORD (Linking it to the UserID)
          // We only insert the UserID and Email. Other fields stay NULL for now.
          if (role === "Patient") {
            const insertPatientSql = `
        INSERT INTO patient (UserID, FirstName)
        VALUES (?, ?)
    `;
    db.query(insertPatientSql, [newUserId, username], (err2) => {
      if (err2) {
          console.error("Patient table initialization failed:", err2);
          // Even if this fails, the user is created, but it's good to log the error
      }
      return res.json({ 
          success: true, 
          message: "Verification email sent! Check your Gmail." 
      });
  });
          } else {

            res.json({ success: true, message: "Verification email sent! Check your Gmail." });
          }
        });
      });
    });
  });
});

// verify token
// verify token
app.get("/verify/:token", (req, res) => {
  // 1. Send the headers on the server response right away
  res.setHeader('ngrok-skip-browser-warning', 'true');
  res.setHeader('Bypass-Tunnel-Reminder', 'true');

  const { token } = req.params;

  const findSql = "SELECT * FROM users WHERE verificationToken = ?";
  db.query(findSql, [token], (err, results) => {
    if (err) return res.status(500).send("Server error during verification");
    if (results.length === 0) return res.status(400).send("Invalid or expired verification link");

    const updateSql = "UPDATE users SET verified = 1, verificationToken = NULL WHERE verificationToken = ?";
    db.query(updateSql, [token], (err, result) => {
      if (err) return res.status(500).send("Could not verify account");
      
      // 2. Serve a page that uses JavaScript to permanently set the bypass cookie in their browser
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Account Verified | CuraAI</title>
          <script>
            // Automatically inject the skip flag into the browser storage before the document displays fully
            document.cookie = "ngrok-skip-browser-warning=true; path=/; max-age=31536000";
            localStorage.setItem('ngrok-skip-browser-warning', 'true');
          </script>
          <style>
            body {
              background-color: #f8fafc;
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              padding: 20px;
            }
            .card {
              max-width: 480px;
              width: 100%;
              background-color: #ffffff;
              border-radius: 32px;
              box-shadow: 0 20px 40px rgba(0,0,0,0.03);
              border: 1px solid #f1f5f9;
              overflow: hidden;
              text-align: center;
            }
            .top-bar {
              height: 8px;
              background-color: #34d399;
            }
            .content {
              padding: 40px 30px;
            }
            .icon-wrapper {
              width: 72px;
              height: 72px;
              background-color: rgba(52, 211, 153, 0.1);
              border-radius: 24px;
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 0 auto 24px auto;
            }
            .icon {
              color: #10b981;
              font-size: 32px;
              font-weight: bold;
            }
            h1 {
              color: #111816;
              font-size: 24px;
              font-weight: 900;
              letter-spacing: -0.5px;
              margin: 0 0 12px 0;
            }
            p {
              color: #64748b;
              font-size: 15px;
              line-height: 1.6;
              margin: 0 0 32px 0;
            }
            .btn {
              background-color: #111816;
              color: #34d399;
              padding: 16px 32px;
              text-decoration: none;
              border-radius: 16px;
              font-weight: 900;
              font-size: 13px;
              text-transform: uppercase;
              letter-spacing: 0.15em;
              display: inline-block;
              cursor: pointer;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="top-bar"></div>
            <div class="content">
              <div class="icon-wrapper">
                <span class="icon">✓</span>
              </div>
              <h1>Email Verified!</h1>
              <p>Your CuraAI medical dashboard is now active. You can close this tab and return to the main application to log in.</p>
              <button onclick="window.close();" class="btn">Close Window</button>
            </div>
          </div>
        </body>
        </html>
      `);
    });
  });
});


// 1. POST: Initiate Reset Password (Creates Temp Credentials)

app.post("/reset-password", (req, res) => {
  const { email, newPassword } = req.body;

  // 1. Check if user exists
  const findUserQuery = "SELECT UserID FROM users WHERE Email = ? LIMIT 1";

  db.query(findUserQuery, [email], (err, results) => {
    if (err) return res.status(500).json({ success: false, message: "Server error" });
    if (results.length === 0) {
      return res.json({ success: false, message: "No account found with this email." });
    }

    const userId = results[0].UserID;

    // 2. Generate secure token
    const token = crypto.randomBytes(32).toString("hex");

    // 3. Update user with verificationToken and tempPassword 
    const updateTokenSql = "UPDATE users SET verificationToken = ?, tempPassword = ? WHERE UserID = ?";
    
    db.query(updateTokenSql, [token, newPassword, userId], (dbErr) => {
      if (dbErr) {
        console.error("DB Error:", dbErr);
        return res.status(500).json({ success: false, message: "Database update failed" });
      }

      // 4. Setup Nodemailer Transporter
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS
        }
      });

      // Combined with your active ngrok dynamic URL variable string rule context
      const resetUrl = `${ngrokUrl.trim()}/confirm-reset/${token}`;
      
      const mailOptions = {
        from: `"CuraAI Security" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: "Action Required: Reset Your CuraAI Password",
        html: `
          <div style="background-color: #f8fafc; padding: 50px 20px; font-family: Arial, sans-serif;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
              <div style="height: 6px; background-color: #10b981;"></div>
              <div style="padding: 40px;">
                <h2 style="color: #1e293b; font-size: 22px; font-weight: 800; margin-bottom: 16px; letter-spacing: -0.025em;">Password Reset Confirmation</h2>
                <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
                  We received a request to change your dashboard access credentials. To complete this authorization change, please confirm your entry below:
                </p>
                <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 12px 16px; margin-bottom: 24px; border-radius: 4px;">
                  <span style="font-size: 13px; font-weight: bold; color: #0f172a;">⚠️ Security Warning:</span>
                  <p style="margin: 4px 0 0 0; color: #64748b; font-size: 13px;">Your current password remains completely unchanged until you interact with the link below.</p>
                </div>
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${resetUrl}" style="background-color: #111816; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 12px; font-size: 13px; font-weight: 800; display: inline-block; transition: all 0.2s;">
                    Confirm & Update Password
                  </a>
                </div>
                <p style="color: #94a3b8; font-size: 11px; text-align: center; margin: 0;">If you did not initiate this system query request, you can safely discard this transmission.</p>
              </div>
            </div>
          </div>
        `
      };

      // 5. Send Mail
      transporter.sendMail(mailOptions, (mailErr, info) => {
        if (mailErr) {
          console.error("Reset Mail Error:", mailErr);
          return res.status(400).json({ success: false, message: "Email delivery failed." });
        }
        
        console.log("Reset email sent via ngrok portal:", info.response);
        res.json({ success: true, message: "Confirmation email sent! Please check your inbox." });
      });
    });
  });
});

// 2. GET: Confirm Password Reset (Performs the Actual Swap)

app.get("/confirm-reset/:token", (req, res) => {
  const { token } = req.params;

  // 1. Locate the account using this precise verificationToken map key
  const findSql = "SELECT UserID, tempPassword FROM users WHERE verificationToken = ? LIMIT 1";
  
  db.query(findSql, [token], (err, results) => {
    if (err) {
      console.error("Token matching system lookup error:", err);
      return res.status(500).send("Internal system server error");
    }
    
    if (results.length === 0) {
      return res.status(400).send(`
        <div style="text-align:center; padding:50px; font-family:Arial, sans-serif;">
          <h2 style="color:#ef4444; font-weight:800;">Link Invalid or Expired</h2>
          <p style="color:#64748b;">This verification token has either expired or already been processed.</p>
        </div>
      `);
    }

    const { UserID, tempPassword } = results[0];

    // 2. The Final Swap: Move tempPassword directly into PasswordHash, then clear tracking tokens
    const finalizeSql = "UPDATE users SET PasswordHash = ?, verificationToken = NULL, tempPassword = NULL WHERE UserID = ?";
    
    db.query(finalizeSql, [tempPassword, UserID], (err2) => {
      if (err2) {
        console.error("Finalizing password upgrade error:", err2);
        return res.status(500).send("Failed to update password configuration records.");
      }
      
      console.log(`🎉 SUCCESS: User ID #${UserID} completed password confirmation over ngrok tunnel.`);

      // Simplified Premium Success Screen (No Redirect Link)
      res.send(`
        <div style="text-align:center; padding:60px 20px; font-family:Arial, sans-serif; background-color:#f8fafc; min-height:100vh; box-sizing:border-box; display:flex; align-items:center; justify-content:center;">
          <div style="max-width:450px; width:100%; background:#ffffff; padding:40px; border-radius:24px; border:1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);">
            <div style="width: 56px; height: 56px; background-color: #d1fae5; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto;">
              <span style="color: #10b981; font-size: 28px; font-weight: bold;">✓</span>
            </div>
            <h2 style="color:#1e293b; font-weight:900; margin-bottom:8px; font-size:24px; letter-spacing:-0.025em;">Password Updated</h2>
            <p style="color:#64748b; font-size:14px; line-height:1.5; margin:0;">Your credentials have been securely updated. You can now close this tab and return to your CuraAI application.</p>
          </div>
        </div>
      `);
    });
  });
});

// Configure the email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

// POST: Book Appointment
// app.post('/appointments/book', (req, res) => {
//   const { userId, doctorId, title, date, startTime, endTime, notes, amount, method } = req.body;

//   // Step 0: Find patientId
//   const patientSql = `SELECT PatientID FROM patient WHERE UserID = ?`;
//   db.query(patientSql, [userId], (err, patientResults) => {
//     if (err || !patientResults || patientResults.length === 0) {
//       return res.status(400).json({ success: false, message: "Patient profile not found." });
//     }

//     const patientId = patientResults[0].PatientID;

//     // Step 1: Check for date/time conflict
//     const checkConflictSql = `
//       SELECT * FROM appointment 
//       WHERE DoctorID = ? AND Date = ? AND StartTime = ? AND Status != 'Cancelled'
//     `;

//     db.query(checkConflictSql, [doctorId, date, startTime], (err2, conflictResults) => {
//       if (err2) return res.status(500).json({ success: false, message: "Database error" });

//       if (conflictResults.length > 0) {
//         return res.status(400).json({ success: false, message: "This slot is already booked for this date." });
//       }

//       // Step 2: Insert into payment table (DoctorID/PatientID removed, Status defaults to Pending)
//       const paymentSql = `
//         INSERT INTO payment (Amount, Date) 
//         VALUES (?, ?)
//       `;

//       db.query(paymentSql, [amount, date], (err3, payResult) => {
//         if (err3) {
//           console.error("Payment Error:", err3);
//           return res.status(500).json({ success: false, message: "Payment failed." });
//         }

//         const paymentId = payResult.insertId;

//         // Step 3: Insert into appointment table
//         const insertApptSql = `
//           INSERT INTO appointment (PatientID, DoctorID, PaymentID, Title, Date, StartTime, EndTime, Notes, Status) 
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled')
//         `;

//         db.query(insertApptSql, [patientId, doctorId, paymentId, title, date, startTime, endTime, notes], (err4, apptResult) => {
//           if (err4) {
//             console.error("Insert Appointment Error:", err4);
//             return res.status(500).json({ success: false, message: "Failed to create appointment" });
//           }

//           res.status(200).json({
//             success: true,
//             appointmentId: apptResult.insertId,
//             message: "Appointment booked successfully!"
//           });
//         });
//       });
//     });
//   });
// });
// POST: Book Appointment
app.post('/appointments/book', (req, res) => {
  const { userId, doctorId, title, date, startTime, endTime, notes, amount, method } = req.body;

  // Step 0: Find patientId and merge First/Last Name to fix the 'undefined' issue
  const patientSql = `SELECT PatientID, CONCAT(FirstName, ' ', LastName) AS FullName FROM patient WHERE UserID = ?`;
  db.query(patientSql, [userId], (err, patientResults) => {
    if (err || !patientResults || patientResults.length === 0) {
      return res.status(400).json({ success: false, message: "Patient profile not found." });
    }

    const patientId = patientResults[0].PatientID;
    const patientName = patientResults[0].FullName; // Now correctly holds "First Last"

    // Step 1: Check for date/time conflict
    const checkConflictSql = `
      SELECT * FROM appointment 
      WHERE DoctorID = ? AND Date = ? AND StartTime = ? AND Status != 'Cancelled'
    `;

    db.query(checkConflictSql, [doctorId, date, startTime], (err2, conflictResults) => {
      if (err2) return res.status(500).json({ success: false, message: "Database error" });

      if (conflictResults.length > 0) {
        return res.status(400).json({ success: false, message: "This slot is already booked for this date." });
      }

      // Step 2: Insert into payment table
      const paymentSql = `
        INSERT INTO payment (Amount, Date) 
        VALUES (?, ?)
      `;

      db.query(paymentSql, [amount, date], (err3, payResult) => {
        if (err3) {
          console.error("Payment Error:", err3);
          return res.status(500).json({ success: false, message: "Payment failed." });
        }

        const paymentId = payResult.insertId;

        // Step 3: Insert into appointment table
        const insertApptSql = `
          INSERT INTO appointment (PatientID, DoctorID, PaymentID, Title, Date, StartTime, EndTime, Notes, Status) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled')
        `;

        db.query(insertApptSql, [patientId, doctorId, paymentId, title, date, startTime, endTime, notes], (err4, apptResult) => {
          if (err4) {
            console.error("Insert Appointment Error:", err4);
            return res.status(500).json({ success: false, message: "Failed to create appointment" });
          }

          // --- EMAIL LOGIC (MINT GREEN & WHITE DESIGN) ---
          const getDoctorEmailSql = `SELECT u.Email, CONCAT(d.FirstName, ' ', d.LastName) AS DoctorName FROM users u JOIN doctor d ON u.UserID = d.UserID WHERE d.DoctorID = ?`;

          db.query(getDoctorEmailSql, [doctorId], (err5, docResults) => {
            if (!err5 && docResults.length > 0) {
              const doctorEmail = docResults[0].Email;
              const doctorName = docResults[0].DoctorName;
              const mailOptions = {
                from: '"CuraAI" <${process.env.GMAIL_USER}>',
                to: doctorEmail,
                subject: 'New Appointment Booking - CuraAI',
                html: `
                  <div style="font-family: sans-serif; padding: 24px; color: #111816; border: 1px solid #f1f5f9; border-radius: 20px; background-color: #fff; max-width: 600px; margin: auto;">
                      <h2 style="color: #34d399; margin-bottom: 20px; text-transform: uppercase;">New Appointment</h2>
                      <p>Hello <strong>Dr. ${doctorName}</strong>,</p>
                      <p>A new appointment has been scheduled. Here are the details:</p>
                      
                      <!-- Main Details Box -->
                      <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #34d399;">
                          <p><strong>Patient:</strong> ${patientName}</p>
                          <p><strong>Service:</strong> ${title}</p>
                          <p><strong>Date:</strong> ${date}</p>
                          <p><strong>Time:</strong> ${startTime} - ${endTime}</p>
                      </div>
              
                      <!-- Notes Box -->
                      <div style="margin-top: 20px; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #34d399;">
                          <p style="color: #64748b; font-size: 13px; margin-bottom: 5px; font-weight: bold;">Notes:</p>
                          <p style="white-space: pre-wrap; margin: 0;">${notes || 'No specific notes provided.'}</p>
                      </div>
                      
                      <p style="margin-top: 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">
                          Sent via CuraAi Healthcare System
                      </p>
                  </div>
                `
              };

              

              transporter.sendMail(mailOptions, (mailErr) => {
                if (mailErr) console.error("Nodemailer Error:", mailErr);
              });
            }
          });

          res.status(200).json({
            success: true,
            appointmentId: apptResult.insertId,
            message: "Appointment booked successfully!"
          });
        });
      });
    });
  });
});



// Cancel appointment logic for 2 hrs before the app only
// app.post('/appointments/cancel', (req, res) => {
//   const { appointmentId } = req.body;

//   // 1. Fetch Status, Date, and StartTime
//   const getApptSql = `SELECT AppointmentID, Date, StartTime, Status FROM appointment WHERE AppointmentID = ?`;

//   db.query(getApptSql, [appointmentId], (err, results) => {
//     if (err || results.length === 0) return res.status(404).json({ success: false, message: "Not found" });

//     const appt = results[0];

//     // 2. Status Check
//     if (appt.Status !== 'Scheduled') {
//       return res.status(400).json({ success: false, message: "Only scheduled appointments can be cancelled." });
//     }

//     // 3. Simple 2-Hour Logic
//     const now = new Date();
//     const cleanDate = appt.Date.toISOString().split('T')[0];
//     const apptFullDateTime = new Date(`${cleanDate}T${appt.StartTime}`);
    
//     const msUntilAppt = apptFullDateTime.getTime() - now.getTime();
//     const twoHoursMs = 2 * 60 * 60 * 1000;

//     if (msUntilAppt < twoHoursMs) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Cancellations must be made at least 2 hours before the appointment time." 
//       });
//     }

//     // 4. Proceed with update
//     const cancelSql = `UPDATE appointment SET Status = 'Cancelled' WHERE AppointmentID = ?`;
//     db.query(cancelSql, [appointmentId], (err2) => {
//       if (err2) return res.status(500).json({ success: false, message: "Update failed" });
//       res.status(200).json({ success: true, message: "Cancelled successfully." });
//     });
//   });
// });

// POST: Cancel Appointment


// app.post('/appointments/cancel', (req, res) => {
//   const { appointmentId } = req.body;

//   // 1. Fetch details INCLUDING Status and CreatedAt for the logic
//   const getApptSql = `
//     SELECT AppointmentID, Date, StartTime, Status, CreatedAt 
//     FROM appointment 
//     WHERE AppointmentID = ?
//   `;

//   db.query(getApptSql, [appointmentId], (err, results) => {
//     if (err || results.length === 0) {
//       return res.status(404).json({ success: false, message: "Appointment not found" });
//     }

//     const appt = results[0];

//     // 2. Check if already processed (Now it works because Status is in the SELECT)
//     if (appt.Status !== 'Scheduled') {
//       return res.status(400).json({ success: false, message: "Only scheduled appointments can be cancelled." });
//     }

//     // 3. SERVER-SIDE TIME LOGIC (Security)
//     const now = new Date();
//     const bookingTime = new Date(appt.CreatedAt);
//     const apptDate = appt.Date.toISOString().split('T')[0]; // Ensure correct date format
//     const apptFullDateTime = new Date(`${apptDate}T${appt.StartTime}`);

//     // Rule A: Within 24h of booking?
//     const msPassedSinceBooking = now.getTime() - bookingTime.getTime();
//     const isWithin24h = msPassedSinceBooking <= 24 * 60 * 60 * 1000;

//     // Rule B: Not too close to appointment (2h buffer)
//     const msUntilAppt = apptFullDateTime.getTime() - now.getTime();
//     const isTooClose = msUntilAppt < 2 * 60 * 60 * 1000;

//     // Final Validation
//     if (!isWithin24h) {
//       return res.status(400).json({ success: false, message: "Cancellation period (24h) has expired." });
//     }
//     if (isTooClose) {
//       return res.status(400).json({ success: false, message: "Too late to cancel. Appointments must be cancelled 2+ hours in advance." });
//     }

//     // 4. If all checks pass, cancel it
//     const cancelSql = `UPDATE appointment SET Status = 'Cancelled' WHERE AppointmentID = ?`;
//     db.query(cancelSql, [appointmentId], (err2) => {
//       if (err2) {
//         console.error("Cancel Error:", err2);
//         return res.status(500).json({ success: false, message: "Failed to cancel appointment" });
//       }
//       res.status(200).json({ success: true, message: "Appointment cancelled successfully." });
//     });
//   });
// });

app.post('/appointments/cancel', (req, res) => {
  const { appointmentId } = req.body;

  // 1. Fetch details - Using DATE_FORMAT to get the string exactly as stored in DB
  const getApptSql = `
    SELECT a.AppointmentID, 
           DATE_FORMAT(a.Date, '%Y-%m-%d') AS formattedDate, 
           a.StartTime, a.Status, a.CreatedAt, a.Title,
           u.Email AS DoctorEmail, CONCAT(d.FirstName, ' ', d.LastName) AS DoctorName,
           CONCAT(p.FirstName, ' ', p.LastName) AS PatientName
    FROM appointment a
    JOIN doctor d ON a.DoctorID = d.DoctorID
    JOIN users u ON d.UserID = u.UserID
    JOIN patient p ON a.PatientID = p.PatientID
    WHERE a.AppointmentID = ?
  `;

  db.query(getApptSql, [appointmentId], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    const appt = results[0];

    if (appt.Status !== 'Scheduled') {
      return res.status(400).json({ success: false, message: "Only scheduled appointments can be cancelled." });
    }

   // 2. SERVER-SIDE TIME LOGIC
   const now = new Date();
   const bookingTime = new Date(appt.CreatedAt);
   
   // We use the string from DATE_FORMAT to build the comparison date safely
   const apptFullDateTime = new Date(`${appt.formattedDate}T${appt.StartTime}`);

   const msPassedSinceBooking = now.getTime() - bookingTime.getTime();
   const isWithin24h = msPassedSinceBooking <= 24 * 60 * 60 * 1000;

   const msUntilAppt = apptFullDateTime.getTime() - now.getTime();
   const isTooClose = msUntilAppt < 2 * 60 * 60 * 1000;

   if (!isWithin24h) {
     return res.status(400).json({ success: false, message: "Cancellation period (24h) has expired." });
   }
   if (isTooClose) {
     return res.status(400).json({ success: false, message: "Too late to cancel (must be 2+ hours notice)." });
   }


    // 3. Update Status
    const cancelSql = `UPDATE appointment SET Status = 'Cancelled' WHERE AppointmentID = ?`;
    db.query(cancelSql, [appointmentId], (err2) => {
      if (err2) return res.status(500).json({ success: false, message: "Failed to cancel" });

      // 4. Send Email using the string-formatted date
      const mailOptions = {
        from: '"CuraAI" <cura.ai2026@gmail.com>',
        to: appt.DoctorEmail,
        subject: 'Appointment Cancelled - CuraAI',
        html: `
          <div style="font-family: sans-serif; padding: 24px; color: #111816; border: 1px solid #f1f5f9; border-radius: 20px; background-color: #fff; max-width: 600px; margin: auto;">
              <h2 style="color: #ef4444; margin-bottom: 20px; text-transform: uppercase;">Appointment Cancelled</h2>
              <p>Hello <strong>Dr. ${appt.DoctorName}</strong>,</p>
              <p>An appointment has been cancelled. Details:</p>
              
              <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #ef4444;">
                  <p><strong>Patient:</strong> ${appt.PatientName}</p>
                  <p><strong>Title:</strong> ${appt.Title}</p>
                  <p><strong>Date:</strong> ${appt.formattedDate}</p>
                  <p><strong>Time:</strong> ${appt.StartTime}</p>
              </div>
              
              <p style="margin-top: 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Sent via CuraAi Healthcare System</p>
          </div>
        `
      };

      transporter.sendMail(mailOptions).catch(e => console.error("Mail Error:", e));
      res.status(200).json({ success: true, message: "Appointment cancelled successfully." });
    });
  });
});




// DELETE route to handle Appointment istead of delleting we put it as hidden 
app.delete('/api/delete-appointment/:id', (req, res) => {
  const AppointmentID = req.params.id;

  // Instead of deleting, we simply update the 'IsDeleted' flag to 1
  const softDeleteQuery = "UPDATE appointment SET IsDeleted = 1 WHERE AppointmentID = ?";

  db.query(softDeleteQuery, [AppointmentID], (err, result) => {
    if (err) {
      console.error("Soft Delete Error:", err);
      return res.status(500).json({ error: "Failed to hide appointment" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    res.status(200).json({ success: true, message: "Appointment hidden successfully" });
  });
});


// fetch appointmments for a specific patient 
app.get('/appointments/:patientId', (req, res) => {
  const { patientId } = req.params;
  const sql = `
    SELECT 
        a.*,
        pay.Status AS paymentstatus,
         pay.Amount AS Amount,
        GROUP_CONCAT(
            CONCAT(
                '{"PrescriptionID":', IFNULL(p.PrescriptionID, 'null'),
                ',"MedicineName":"', IFNULL(REPLACE(p.MedicineName, '"', '\\"'), ''),
                '","Dosage":"', IFNULL(REPLACE(p.Dosage, '"', '\\"'), ''),
                '","Frequency":"', IFNULL(REPLACE(p.Frequency, '"', '\\"'), ''),
                '","StartDate":"', IFNULL(p.StartDate, ''),
 '","EndDate":"', IFNULL(p.EndDate, ''),
                '","Notes":"', IFNULL(REPLACE(p.Notes, '"', '\\"'), ''), '"}'
            )
            SEPARATOR ','
        ) AS MedicinesRaw
    FROM appointment a
    LEFT JOIN prescription p ON a.AppointmentID = p.AppointmentID
    LEFT JOIN payment pay ON a.PaymentID = pay.PaymentID
    WHERE a.PatientID = ?
    GROUP BY a.AppointmentID
    ORDER BY a.Date DESC, a.StartTime DESC;
  `;

  db.query(sql, [patientId], (err, results) => {
    if (err) {
      console.error("SQL Error:", err.message);
      return res.status(500).json({ error: "Database error" });
    }

    const formattedResults = results.map(row => {
      let medicinesArray = [];
      if (row.MedicinesRaw) {
        try {
          // Wrap in brackets because GROUP_CONCAT creates a list of objects, not a list in an array
          medicinesArray = JSON.parse(`[${row.MedicinesRaw}]`);
        } catch (parseError) {
          console.error("JSON Parse Error for Appt " + row.AppointmentID, parseError.message);
          medicinesArray = [];
        }
      }
      return {
        ...row,
        Medicines: medicinesArray
      };
    });

    res.status(200).json(formattedResults);
  });
});


// GET: Fetch booked slots for a specific doctor and date
app.get('/appointments/booked/:doctorId/:date', (req, res) => {
  const { doctorId, date } = req.params;

  // use the same logic as your conflict check
  const sql = `
      SELECT StartTime FROM appointment 
      WHERE DoctorID = ? AND Date = ? AND Status != 'Cancelled'
  `;

  db.query(sql, [doctorId, date], (err, results) => {
    if (err) return res.status(500).json([]);
    // returns an array like: [{StartTime: "10:00:00"}, {StartTime: "14:00:00"}]
    res.json(results);
  });
});


// GET: Patient Profile with Contact Info
app.get('/patient-profile/:userId', (req, res) => {
  const userId = req.params.userId;

  const query = `
    SELECT 
      p.*,
      u.Email AS userEmail,
      GROUP_CONCAT(c.PhoneNumber SEPARATOR ',') AS PhoneNumber
    FROM patient p
    LEFT JOIN users u ON p.UserID = u.UserID
    LEFT JOIN patient_contact c ON p.PatientID = c.PatientID
    WHERE p.UserID = ?
    GROUP BY p.PatientID
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error("SQL Error:", err.message);
      return res.status(500).json({ error: "Database error" });
    }

    if (!results || results.length === 0) {
      return res.json({});
    }

    const profile = results[0];
    // Keep the same field name "PhoneNumber" but return as array if multiple exist
    profile.PhoneNumber = profile.PhoneNumber
      ? profile.PhoneNumber.split(',')
      : [];

    res.json(profile);
  });
});


// PUT: Update Patient Profile
app.put("/patient-profile/:patientId", upload.single("ProfilePhoto"), (req, res) => {
  const patientId = req.params.patientId;
  const data = req.body;
  const photoPath = req.file ? `/uploads/${req.file.filename}` : data.ProfilePhoto;

  const patientUpdate = `
    UPDATE patient SET 
      FirstName=?, LastName=?, Gender=?, DateOfBirth=?, Address=?, 
      BloodType=?, InsuranceProvider=?, Allergies=?, ProfilePhoto=?, 
      Budget=?, ChronicDisease=?, PrefferedDrGender=?, PrefferesDrLanguage=? 
    WHERE PatientID=?`;

  db.query(patientUpdate, [
    data.FirstName, data.LastName, data.Gender, data.DateOfBirth, data.Address,
    data.BloodType, data.InsuranceProvider, data.Allergies, photoPath,
    data.Budget, data.ChronicDisease, data.PrefferedDrGender, data.PrefferesDrLanguage,
    patientId
  ], (err) => {
    if (err) return res.status(500).json({ error: "Failed to update patient" });

    // --- UPDATED PHONE SYNC LOGIC ---
    if (data.PhoneNumber !== undefined) {
      const newNumbers = data.PhoneNumber.split(',')
        .map(num => num.trim())
        .filter(num => num !== "");

      // 1. Wipe all existing numbers
      db.query(`DELETE FROM patient_contact WHERE PatientID = ?`, [patientId], (errDel) => {
        if (errDel) return res.status(500).json({ error: "Delete Phone Error" });

        if (newNumbers.length > 0) {
          const values = newNumbers.map(num => [patientId, num]);
          const insertQuery = `INSERT INTO patient_contact (PatientID, PhoneNumber) VALUES ?`;

          db.query(insertQuery, [values], (errIns) => {
            if (errIns) return res.status(500).json({ error: "Insert Phone Error" });

            // SUCCESS: Everything finished
            return res.json({ message: "Profile updated successfully!" });
          });
        } else {
          // SUCCESS: Deleted all numbers and none to add
          return res.json({ message: "Profile updated successfully!" });
        }
      });
    } else {
      // SUCCESS: No phone data provided, but patient info updated
      return res.json({ message: "Profile updated successfully!" });
    }
  });
});


// 2. Contact Route for email sending
app.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  // 1. Configure Transporter
  // 1. Configure Transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      // Use the names you actually wrote in your .env file
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS
    }
  });

  const mailOptions = {
    from: email,
    to: 'cura.ai2026@gmail.com',
    subject: `CuraAi Support: ${subject}`,
    html: `
          <div style="font-family: sans-serif; padding: 24px; color: #111816; border: 1px solid #f1f5f9; border-radius: 20px; background-color: #fff;">
              <h2 style="color: #34d399; margin-bottom: 20px;">NEW INQUIRY</h2>
              <p><strong>Sender:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <div style="margin-top: 20px; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #34d399;">
                  <p style="white-space: pre-wrap; margin: 0;">${message}</p>
              </div>
              <p style="margin-top: 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">
                  Sent via CuraAi System
              </p>
          </div>
      `
  };

  // Use Promise chaining instead of try/catch
  transporter.sendMail(mailOptions)
    .then(() => {
      res.status(200).json({
        success: true,
        message: "Email sent successfully"
      });
    })
    .catch((error) => {
      console.error("Nodemailer Error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to send email"
      });
    });
});


app.use("/uploads", express.static("uploads"));

// fetch info for the clinic overview page and statistics 
app.get('/provider/clinic-overview/:userId', (req, res) => {
  const { userId } = req.params;

  if (!userId || userId === 'undefined') {
    return res.status(400).json({ error: "User ID is required" });
  }

  // CHANGE: Select FirstName and LastName directly here
  const findDoctorQuery = `SELECT DoctorID, FirstName, LastName FROM doctor WHERE UserID = ?`;

  db.query(findDoctorQuery, [userId], (err, drResult) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (drResult.length === 0) return res.status(404).json({ error: "Doctor not found" });

    const doctorId = drResult[0].DoctorID;
    const drFirstName = drResult[0].FirstName; // Capture this constant
    const drLastName = drResult[0].LastName;
    const queries = {
      stats: `SELECT 
              (SELECT COUNT(DISTINCT PatientID) FROM appointment WHERE DoctorID = ?) as totalPatients,
              (SELECT COUNT(*) FROM appointment WHERE DoctorID = ? AND Status = 'Scheduled') as upcoming,
              (SELECT COUNT(*) FROM appointment WHERE DoctorID = ? AND Status = 'Completed') as completed,
              (SELECT COALESCE(AVG(Rating), 0) FROM reviews WHERE DoctorID = ?) as satisfaction`,

      // WEEKLY: Excludes 'Cancelled' from both Volume and Revenue
      weeklyTrends: `SELECT 
              DAYNAME(a.Date) as day, 
              COUNT(DISTINCT a.AppointmentID) as patientCount,
              SUM(CASE WHEN p.Status = 'Paid' THEN d.ConsultationFee ELSE 0 END) as revenue
          FROM appointment a
          JOIN doctor d ON a.DoctorID = d.DoctorID
          LEFT JOIN payment p ON a.PaymentID = p.PaymentID
          WHERE a.DoctorID = ? 
            AND a.Status IN ('Scheduled', 'Completed') -- Strictly active appointments
            AND a.Date BETWEEN DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND CURDATE()
          GROUP BY day, d.ConsultationFee
          ORDER BY FIELD(day, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')`,

      // OVERALL: Monthly totals for active (Paid) fees only
      overallTrends: `SELECT 
              MONTHNAME(a.Date) as day, 
              COUNT(DISTINCT a.AppointmentID) as patientCount,
              SUM(CASE WHEN p.Status = 'Paid' THEN d.ConsultationFee ELSE 0 END) as revenue
          FROM appointment a
          JOIN doctor d ON a.DoctorID = d.DoctorID
          LEFT JOIN payment p ON a.PaymentID = p.PaymentID
          WHERE a.DoctorID = ?
            AND a.Status IN ('Scheduled', 'Completed') -- Strictly active appointments
          GROUP BY MONTH(a.Date), day, d.ConsultationFee
          ORDER BY MONTH(a.Date) ASC`,

          

      appointments: `SELECT 
              a.*, 
              p.FirstName, p.LastName, p.PatientID,p.ProfilePhoto,p.Gender,p.DateOfBirth, py.Status as PaymentStatus,
              CONCAT(d.FirstName, ' ', d.LastName) AS DoctorName,
              d.FirstName,
              CONCAT(p.FirstName, ' ', p.LastName) AS PatientName ,
              GROUP_CONCAT(
                DISTINCT CONCAT(
                  '{"PrescriptionID":', IFNULL(pr.PrescriptionID, 'null'),
                  ',"MedicineName":"', IFNULL(REPLACE(pr.MedicineName, '"', '\\\\"'), ''),
                  '","Dosage":"', IFNULL(REPLACE(pr.Dosage, '"', '\\\\"'), ''),
                  '","Frequency":"', IFNULL(REPLACE(pr.Frequency, '"', '\\\\"'), ''),
                  '","StartDate":"', IFNULL(pr.StartDate, ''),
                  '","EndDate":"', IFNULL(pr.EndDate, ''),
                  '","Notes":"', IFNULL(REPLACE(pr.Notes, '"', '\\\\"'), ''), '"}'
                )
                SEPARATOR ','
              ) AS MedicinesRaw
          FROM appointment a 
          JOIN patient p ON a.PatientID = p.PatientID 
          JOIN payment py ON  a.PaymentID = py.PaymentID
          JOIN doctor d ON a.DoctorID = d.DoctorID 
          LEFT JOIN prescription pr ON a.AppointmentID = pr.AppointmentID
          WHERE a.DoctorID = ?
          GROUP BY a.AppointmentID
          ORDER BY a.Date DESC, a.StartTime ASC`
    };

    db.query(queries.stats, [doctorId, doctorId, doctorId, doctorId], (err, statsResult) => {
      if (err) return res.status(500).json({ error: "Stats fetch failed" });

      db.query(queries.weeklyTrends, [doctorId], (err, weeklyTrendsResult) => {
        if (err) return res.status(500).json({ error: "Weekly trends fetch failed" });

        db.query(queries.overallTrends, [doctorId], (err, overallTrendsResult) => {
          if (err) return res.status(500).json({ error: "Overall trends fetch failed" });

          db.query(queries.appointments, [doctorId], (err, apptResult) => {
            if (err) return res.status(500).json({ error: "Schedule fetch failed" });

            const processedAppointments = apptResult.map(appt => {
              let medicines = [];
              if (appt.MedicinesRaw) {
                try {
                  // Wrap in brackets to form a valid JSON array string
                  medicines = JSON.parse(`[${appt.MedicinesRaw}]`);
                } catch (e) {
                  console.error("Prescription Parsing Error for Appt ID:", appt.AppointmentID, e);
                  medicines = [];
                }
              }

              // Clean up the object before sending to frontend
              const { MedicinesRaw, ...cleanAppt } = appt;
              return { ...cleanAppt, Medicines: medicines };
            });

            res.json({
              // NEW: Send the name explicitly
              doctorInfo: {
                FirstName: drFirstName,
                LastName: drLastName
              },
              overview: statsResult[0] || { totalPatients: 0, upcoming: 0, completed: 0, satisfaction: 0 },
              weeklyTrends: weeklyTrendsResult,
              overallTrends: overallTrendsResult,
              allAppointments: processedAppointments
            });
          });
        });
      });
    });
  });
});

// GET /provider/reviews/:doctorId
app.get('/provider/reviews/:doctorId', (req, res) => {
  const { doctorId } = req.params;

  // We join with the Patient table to get the name and photo of the person who left the review
  const query = `
      SELECT 
          r.ReviewID, 
          r.Rating, 
          r.Comment, 
          r.ReviewDate, 
          p.FirstName, 
          p.LastName, 
          p.ProfilePhoto
      FROM reviews r
      JOIN patient p ON r.PatientID = p.PatientID
      WHERE r.DoctorID = ?
      ORDER BY r.ReviewDate DESC
  `;

  db.query(query, [doctorId], (err, results) => {
      if (err) {
          console.error("SQL Error in Reviews:", err);
          return res.status(500).json({ error: "Could not fetch reviews" });
      }
      res.json(results);
  });
});


// Get all schedule data for a specific doctor
// app.get('/api/doctor-schedule/:id', (req, res) => {
//   const doctorId = req.params.id;

//   // 1. Match 'DayOfWeek' and 'Status' exactly as they appear in your table
//   const q1 = "SELECT AvailabilityID, DayOfWeek, StartTime, EndTime, Status FROM availability WHERE DoctorID = ? AND Status = 'Available'";

//   // 2. Add StartTime and EndTime to the selection so the frontend can show WHEN the doctor is off
//   const q2 = "SELECT UnavailabilityID, DATE_FORMAT(UnavailableDate, '%Y-%m-%d') as UnavailableDate, StartTime, EndTime, Reason FROM unavailability WHERE DoctorID = ? AND IsDeleted = 0";

//   // 3. Ensure the 'appointment' table actually has an 'IsDeleted' column
//   const q3 = `SELECT AppointmentID, DATE_FORMAT(Date, '%Y-%m-%d') as Date, 
//   StartTime,  p.FirstName, 
//           p.LastName, 
//           p.ProfilePhoto
      
      
//       , status FROM appointment
//       JOIN patient p ON appointment.PatientID = p.PatientID
//        WHERE DoctorID = ? AND IsDeleted = 0`;

//   db.query(q1, [doctorId], (err, weekly) => {
//     if (err) {
//       console.error("Error in q1:", err);
//       return res.status(500).json({ error: "Weekly availability fetch failed", details: err });
//     }
    
//     db.query(q2, [doctorId], (err, offDays) => {
//       if (err) {
//         console.error("Error in q2:", err);
//         return res.status(500).json({ error: "Unavailability fetch failed", details: err });
//       }

//       db.query(q3, [doctorId], (err, appts) => {
//         if (err) {
//           console.error("Error in q3:", err);
//           return res.status(500).json({ error: "Appointments fetch failed", details: err });
//         }
        
//         res.status(200).json({
//           weekly,
//           offDays,
//           appointments: appts
//         });
//       });
//     });
//   });
// });

// Add a new unavailability (Off-day)
// app.post('/api/add-unavailability', (req, res) => {
//   const { DoctorID, Date, Reason } = req.body;
//   const query = "INSERT INTO unavailability (DoctorID, UnavailableDate, Reason) VALUES (?, ?, ?)";

//   db.query(query, [DoctorID, Date, Reason], (err, result) => {
//     if (err) return res.status(500).json({ error: "Failed to add off-day" });
//     res.status(200).json({ success: true, id: result.insertId });
//   });
// });


// --- 1. GET FULL SCHEDULE ---
app.get('/api/doctor-schedule/:id', (req, res) => {
  const doctorId = req.params.id;
  
  const qWeekly = "SELECT * FROM availability WHERE DoctorID = ?";
  const qOffDays = "SELECT *, DATE_FORMAT(UnavailableDate, '%Y-%m-%d') as DateOnly FROM unavailability WHERE DoctorID = ?";
  // FIX: Added DATE_FORMAT for the appointment date
  const qAppts = `
    SELECT a.*, DATE_FORMAT(a.Date, '%Y-%m-%d') as DateOnly, p.FirstName, p.LastName, p.ProfilePhoto 
    FROM appointment a 
    JOIN patient p ON a.PatientID = p.PatientID 
    WHERE a.DoctorID = ? AND a.IsDeleted = 0`;

  db.query(qWeekly, [doctorId], (err, weekly) => {
    db.query(qOffDays, [doctorId], (err2, offDays) => {
      db.query(qAppts, [doctorId], (err3, appts) => {
        res.json({ weekly, offDays, appointments: appts });
      });
    });
  });
});

// --- 2. WEEKLY AVAILABILITY CRUD ---
app.post('/api/availability', (req, res) => {
  const { DoctorID, DayOfWeek, StartTime, EndTime, Status } = req.body;
  const q = "INSERT INTO availability (DoctorID, DayOfWeek, StartTime, EndTime, Status) VALUES (?, ?, ?, ?, ?)";
  db.query(q, [DoctorID, DayOfWeek, StartTime, EndTime, Status || 'Available'], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

app.delete('/api/availability/:id', (req, res) => {
  db.query("DELETE FROM availability WHERE AvailabilityID = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

// --- 3. UNAVAILABILITY (OFF-DAYS) CRUD ---
app.post('/api/add-unavailability', (req, res) => {
  const { DoctorID, Date, StartTime, EndTime, Reason } = req.body;
  const q = "INSERT INTO unavailability (DoctorID, UnavailableDate, StartTime, EndTime, Reason) VALUES (?, ?, ?, ?, ?)";
  db.query(q, [DoctorID, Date, StartTime || '00:00:00', EndTime || '23:59:59', Reason], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

app.delete('/api/unavailability/:id', (req, res) => {
  db.query("DELETE FROM unavailability WHERE UnavailabilityID = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});


// POST: Comprehensive Clinical Update
// app.post('/provider/complete-session', (req, res) => {
//   const { 
//     AppointmentID, 
//     Status, 
//     FinalDiagnosis, 
//     PaymentStatus, 
//     PaymentID, 
//     Medicines, 
//     PatientID, 
//     DoctorID 
//   } = req.body;

//   db.getConnection((err, connection) => {
//     if (err) return res.status(500).json(err);

//     connection.beginTransaction((err) => {
//       if (err) return res.status(500).json(err);

//       // 1. Update Appointment & Diagnosis
//       const q1 = "UPDATE appointment SET Status = ?, FinalDiagnosis = ? WHERE AppointmentID = ?";
//       connection.query(q1, [Status, FinalDiagnosis, AppointmentID], (err1) => {
//         if (err1) return connection.rollback(() => res.status(500).json(err1));

//         // 2. Update Payment Status
//         const q2 = "UPDATE payment SET Status = ? WHERE PaymentID = ?";
//         connection.query(q2, [PaymentStatus, PaymentID], (err2) => {
//           if (err2) return connection.rollback(() => res.status(500).json(err2));

//           // 3. Handle Prescription Array (Bulk Insert)
//           if (Medicines && Medicines.length > 0) {
//             // Updated map to include StartDate and EndDate from the frontend
//             const values = Medicines.map(m => [
//               PatientID, 
//               DoctorID, 
//               AppointmentID, 
//               m.MedicineName, 
//               m.Dosage, 
//               m.Frequency, 
//               m.Notes,
//               m.StartDate, // New Field
//               m.EndDate    // New Field
//             ]);

//             // Updated query to include the new columns
//             const q3 = "INSERT INTO prescription (PatientID, DoctorID, AppointmentID, MedicineName, Dosage, Frequency, Notes, StartDate, EndDate) VALUES ?";
            
//             connection.query(q3, [values], (err3) => {
//               if (err3) return connection.rollback(() => res.status(500).json(err3));
              
//               connection.commit((err) => {
//                 if (err) return connection.rollback(() => res.status(500).json(err));
//                 res.json({ success: true });
//               });
//             });
//           } else {
//             connection.commit((err) => {
//               if (err) return connection.rollback(() => res.status(500).json(err));
//               res.json({ success: true });
//             });
//           }
//         });
//       });
//     });
//     // Release connection back to pool
//     connection.release();
//   });
// });

app.post('/provider/complete-session', (req, res) => {
  const { 
    AppointmentID, 
    Status, 
    FinalDiagnosis, 
    PaymentStatus, 
    PaymentID, 
    Medicines, 
    PatientID, 
    DoctorID 
  } = req.body;

  db.getConnection((err, connection) => {
    if (err) return res.status(500).json(err);

    connection.beginTransaction((err) => {
      if (err) return res.status(500).json(err);

      // --- HELPER: Fetch Names, Emails, and Appointment Details ---
      const getInfoSql = `
        SELECT p.FirstName AS PatientName, u.Email AS PatientEmail, 
               CONCAT(d.FirstName, ' ', d.LastName) AS DoctorName,
               a.Title, a.Date, a.StartTime
        FROM patient p
        JOIN users u ON p.UserID = u.UserID
        JOIN doctor d ON d.DoctorID = ?
        JOIN appointment a ON a.AppointmentID = ?
        WHERE p.PatientID = ?
      `;

      connection.query(getInfoSql, [DoctorID, AppointmentID, PatientID], (errInfo, infoResults) => {
        if (errInfo) return connection.rollback(() => res.status(500).json(errInfo));
        
        const info = infoResults[0];
        const formattedDate = new Date(info.Date).toLocaleDateString();

        // 1. Update Appointment & Diagnosis
        const q1 = "UPDATE appointment SET Status = ?, FinalDiagnosis = ? WHERE AppointmentID = ?";
        connection.query(q1, [Status, FinalDiagnosis, AppointmentID], (err1) => {
          if (err1) return connection.rollback(() => res.status(500).json(err1));

          // 2. Update Payment Status
          const q2 = "UPDATE payment SET Status = ? WHERE PaymentID = ?";
          connection.query(q2, [PaymentStatus, PaymentID], (err2) => {
            if (err2) return connection.rollback(() => res.status(500).json(err2));

            // Logic to handle emails after commit
            const sendEmails = () => {
              let mainEmailSent = false;

              // SCENARIO 1: Session Completed (Detailed Report)
              if (Status === 'Completed' && Medicines && Medicines.length > 0) {
                const mailOptions = {
                  from: '"CuraAI" <cura.ai2026@gmail.com>',
                  to: info.PatientEmail,
                  subject: 'Medical Update: Prescription & Results - CuraAI',
                  html: `
                    <div style="font-family: sans-serif; padding: 24px; color: #111816; border: 1px solid #f1f5f9; border-radius: 20px; background-color: #fff; max-width: 600px; margin: auto;">
                        <h2 style="color: #34d399; margin-bottom: 20px; text-transform: uppercase;">Session Completed</h2>
                        <p>Hello <strong>${info.PatientName}</strong>,</p>
                        <p>Dr. <strong>${info.DoctorName}</strong> has finalized your results for your appointment.</p>
                        
                        <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #34d399;">
                            <p><strong>Service:</strong> ${info.Title}</p>
                            <p><strong>Appointment Date:</strong> ${formattedDate}</p>
                            <p><strong>Appointment Time:</strong> ${info.StartTime}</p>
                            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 10px 0;">
                            <p><strong>Diagnosis:</strong> ${FinalDiagnosis}</p>
                            <p><strong>Prescription:</strong> ${Medicines.length} medicine(s) prescribed.</p>
                        </div>
                        <p style="font-size: 13px; color: #64748b;">Log in to your dashboard to view full instructions and dosages.</p>
                        <p style="margin-top: 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Sent via CuraAi Healthcare System</p>
                    </div>`
                };
                transporter.sendMail(mailOptions).catch(e => console.log("Mail Error:", e));
                mainEmailSent = true; 
              }

              // SCENARIO 2: Payment Update (Sent only if Scenario 1 wasn't triggered)
              if (PaymentStatus === 'Paid' && !mainEmailSent) {
                const payOptions = {
                  from: '"CuraAI" <cura.ai2026@gmail.com>',
                  to: info.PatientEmail,
                  subject: 'Payment Confirmed - CuraAI',
                  html: `
                    <div style="font-family: sans-serif; padding: 24px; color: #111816; border: 1px solid #f1f5f9; border-radius: 20px; background-color: #fff; max-width: 600px; margin: auto;">
                        <h2 style="color: #34d399; margin-bottom: 20px; text-transform: uppercase;">Payment Received</h2>
                        <p>Hello <strong>${info.PatientName}</strong>,</p>
                        <p>Your payment for your appointment with <strong>Dr. ${info.DoctorName}</strong> has been processed.</p>
                        <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #34d399;">
                            <p><strong>Service:</strong> ${info.Title}</p>
                            <p><strong>Date:</strong> ${formattedDate}</p>
                            <p><strong>Time:</strong> ${info.StartTime}</p>
                            <p><strong>Status:</strong> Paid / Confirmed</p>
                        </div>
                        <p style="margin-top: 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Sent via CuraAi Healthcare System</p>
                    </div>`
                };
                transporter.sendMail(payOptions).catch(e => console.log("Mail Error:", e));
              }

              // SCENARIO 3: Cancellation
              if (Status === 'Cancelled') {
                const cancelOptions = {
                  from: '"CuraAI" <cura.ai2026@gmail.com>',
                  to: info.PatientEmail,
                  subject: 'Appointment Update: Cancelled - CuraAI',
                  html: `
                    <div style="font-family: sans-serif; padding: 24px; color: #111816; border: 1px solid #f1f5f9; border-radius: 20px; background-color: #fff; max-width: 600px; margin: auto;">
                        <h2 style="color: #ef4444; margin-bottom: 20px; text-transform: uppercase;">Appointment Cancelled</h2>
                        <p>Hello <strong>${info.PatientName}</strong>,</p>
                        <p>We regret to inform you that your appointment with <strong>Dr. ${info.DoctorName}</strong> has been cancelled.</p>
                        <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 12px; border-left: 4px solid #ef4444;">
                            <p><strong>Service:</strong> ${info.Title}</p>
                            <p><strong>Scheduled Date:</strong> ${formattedDate}</p>
                            <p><strong>Scheduled Time:</strong> ${info.StartTime}</p>
                        </div>
                        <p>Please log in to your dashboard to reschedule your visit.</p>
                        <p style="margin-top: 20px; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Sent via CuraAi Healthcare System</p>
                    </div>`
                };
                transporter.sendMail(cancelOptions).catch(e => console.log("Mail Error:", e));
              }
            };

            // 3. Handle Prescription Array
            if (Medicines && Medicines.length > 0) {
              const values = Medicines.map(m => [
                PatientID, DoctorID, AppointmentID, m.MedicineName, m.Dosage, m.Frequency, m.Notes, m.StartDate, m.EndDate
              ]);

              const q3 = "INSERT INTO prescription (PatientID, DoctorID, AppointmentID, MedicineName, Dosage, Frequency, Notes, StartDate, EndDate) VALUES ?";
              connection.query(q3, [values], (err3) => {
                if (err3) return connection.rollback(() => res.status(500).json(err3));
                
                connection.commit((err) => {
                  if (err) return connection.rollback(() => res.status(500).json(err));
                  sendEmails(); 
                  res.json({ success: true });
                });
              });
            } else {
              connection.commit((err) => {
                if (err) return connection.rollback(() => res.status(500).json(err));
                sendEmails(); 
                res.json({ success: true });
              });
            }
          });
        });
      });
    });
    connection.release();
  });
});
// GET full patient profile for doctors
// index.js

// 1. Fetch full patient profile details
// index.js

// 1. Fetch full patient profile details
// index.js

app.get('/patient-profile/:id', (req, res) => {
  const patientId = req.params.id;
  // We use the exact column name from your DB: PatientID
  const query = "SELECT * FROM patient WHERE PatientID = ?"; 
  
  db.query(query, [patientId], (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.length > 0) {
          // Send the first result back to the frontend
          res.json(result[0]); 
      } else {
          res.status(404).json({ message: "Patient not found" });
      }
  });
});
// 2. Fetch appointments for this patient that belong ONLY to the logged-in doctor
// index.js

// Fetch appointments for a specific patient
app.get('/appointments/patient/:id', (req, res) => {
  const patientId = req.params.id;
  // Query the appointment table using the PatientID column
  const query = "SELECT * FROM appointment WHERE PatientID = ? ORDER BY Date DESC";
  
  db.query(query, [patientId], (err, results) => {
      if (err) {
          console.error(err);
          return res.status(500).json(err);
      }
      res.json(results);
  });
});





//--------------------
//Admin Routes
//---------------------
app.get('/admin/overview', (req, res) => {
  const qPatients = "SELECT COUNT(*) as total FROM patient";
  const qDoctors = "SELECT COUNT(*) as total FROM doctor";
  const qAppointments = "SELECT COUNT(*) as total FROM appointment";
  const qCompleted = "SELECT COUNT(*) as total FROM appointment WHERE Status = 'Completed'";
  const qLead = `
    SELECT CONCAT(d.FirstName, ' ', d.LastName) as name
    FROM doctor d 
    JOIN appointment a ON d.DoctorID = a.DoctorID
    WHERE a.Status = 'Completed'
    GROUP BY d.DoctorID, d.FirstName, d.LastName
    ORDER BY COUNT(a.AppointmentID) DESC LIMIT 1
  `;

  // Start the chain
  db.query(qPatients, (err, pRes) => {
    if (err) return res.status(500).json(err);

    db.query(qDoctors, (err, dRes) => {
      if (err) return res.status(500).json(err);

      db.query(qAppointments, (err, aRes) => {
        if (err) return res.status(500).json(err);

        db.query(qCompleted, (err, cRes) => {
          if (err) return res.status(500).json(err);

          db.query(qLead, (err, lsRes) => {
            if (err) return res.status(500).json(err);

            // Handle leadSpecialist logic: 
            // In callback mode, lsRes is just the rows array.
            console.log("Raw Database Result (lsRes):", lsRes); // Check if Alice is here
    
            const topDocName = (lsRes && lsRes.length > 0) ? lsRes[0].name : 'No Activity';
            console.log("Extracted Name:", topDocName); // Check if the extraction logic works
            // Sending the EXACT same variable names as your original request
            res.json({
              patients: pRes[0].total,
              doctors: dRes[0].total,
              appointments: aRes[0].total,
              completed: cRes[0].total,
              leadSpecialist: topDocName 
            });
          });
        });
      });
    });
  });
});

app.get('/admin/dashboard', (req, res) => {
  // 1. SET DEFAULT TO MONTH
  const range = req.query.range || 'month'; 
  let dateFilter, trendsDateFilter, trendFormat;

  switch(range) {
    case 'day':
      dateFilter = "DATE(Date) = CURDATE()";
      trendsDateFilter = "DATE(Date) = CURDATE()";
      trendFormat = "%H:00";
      break;
    case 'week':
      dateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
      trendsDateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
      trendFormat = "%a"; // Mon, Tue...
      break;
    case 'month':
      // ROLLING 30 DAYS: Filters from 30 days ago until TODAY
      dateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND Date <= CURDATE()";
      trendsDateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND Date <= CURDATE()";
      trendFormat = "%d %b"; // 12 May
      break;
    case 'all': 
      dateFilter = "1=1";
      trendsDateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)";
      trendFormat = "%b %Y"; // Jan 2026
      break;
  }

  const queries = {
    kpis: `
      SELECT 
        COALESCE(SUM(Status IN ('Scheduled', 'Completed')), 0) as totalInPeriod,
        ROUND(IFNULL(SUM(Status = 'Completed') / NULLIF(COUNT(*), 0) * 100, 0), 0) as completionRate,
        ROUND(IFNULL(SUM(Status = 'Cancelled') / NULLIF(COUNT(*), 0) * 100, 0), 0) as cancellationRate,
        (SELECT COUNT(*) FROM doctor) as overallDoctors,
        (SELECT COUNT(*) FROM patient) as overallPatients
      FROM appointment WHERE ${dateFilter}
    `,

    trends: `
      SELECT 
        DATE_FORMAT(Date, '${trendFormat}') as label,
        SUM(CASE WHEN Status = 'Scheduled' THEN 1 ELSE 0 END) as total,
        SUM(Status = 'Completed') as completed
      FROM appointment
      WHERE ${trendsDateFilter}
      GROUP BY Date  -- FIX: Group by raw date to keep years/months separate
      ORDER BY Date ASC -- FIX: Guarantees chronological timeline
    `,

    // Doctor Efficiency (Utilization removed)
    doctors: `
      SELECT 
        CONCAT(d.FirstName, ' ', d.LastName) as name,
        COUNT(DISTINCT CASE WHEN ${dateFilter} THEN a.AppointmentID END) as totalAppointments,
        ROUND(IFNULL(SUM(CASE WHEN a.Status = 'Cancelled' AND ${dateFilter} THEN 1 ELSE 0 END) / 
              NULLIF(COUNT(DISTINCT CASE WHEN ${dateFilter} THEN a.AppointmentID END), 0) * 100, 0), 1) as cancelRate,
        d.AverageRating as rating
      FROM doctor d
      LEFT JOIN appointment a ON d.DoctorID = a.DoctorID
      GROUP BY d.DoctorID, d.FirstName, d.LastName, d.AverageRating
      ORDER BY totalAppointments DESC
    `,

    peakHours: `
      SELECT DATE_FORMAT(StartTime, '%H:00') as hourLabel, COUNT(*) as count 
      FROM appointment WHERE Status != 'Cancelled' AND ${dateFilter} 
      GROUP BY hourLabel ORDER BY hourLabel ASC
    `,

    peakDays: `
      SELECT DAYNAME(Date) as day, COUNT(*) as count, WEEKDAY(Date) as idx 
      FROM appointment WHERE Status != 'Cancelled' AND ${dateFilter} 
      GROUP BY day, idx ORDER BY idx
    `,

    weeklyComparison: `
      SELECT 
        SUM(Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS thisWeek,
        SUM(Date BETWEEN DATE_SUB(CURDATE(), INTERVAL 14 DAY) AND DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS lastWeek
      FROM appointment
    `,

    // New Dynamic Insight: Find the Top Doctor for the strategy bar
    // Change this in your queries object
topDoctor: `
SELECT CONCAT(d.FirstName, ' ', d.LastName) as name
FROM doctor d 
LEFT JOIN appointment a ON d.DoctorID = a.DoctorID
WHERE ${dateFilter} 
GROUP BY d.DoctorID, d.FirstName, d.LastName
ORDER BY COUNT(a.AppointmentID) DESC 
LIMIT 1
`
  };

  const promiseQuery = (q) => new Promise((resolve, reject) => {
    db.query(q, (err, data) => err ? reject(err) : resolve(data));
  });

  Promise.all([
    promiseQuery(queries.kpis),
    promiseQuery(queries.trends),
    promiseQuery(queries.doctors),
    promiseQuery(queries.peakHours),
    promiseQuery(queries.peakDays),
    promiseQuery(queries.weeklyComparison),
    promiseQuery(queries.topDoctor)
  ])
  .then(([k, t, d, p, pd, w, td]) => {
    res.json({ 
      kpis: k[0] || {}, 
      trends: t, 
      doctors: d, 
      peak: p, 
      peakDays: pd, 
      weeklyComparison: w[0], 
      topDoctor: td[0]?.name || 'No Activity' 
    });
  })
  .catch(err => {
    console.error("Dashboard Error:", err);
    res.status(500).json({ error: err.message });
  });
});




// app.get('/admin/dashboard', (req, res) => {
//   const range = req.query.range || 'week';
  
//   let dateFilter, trendsDateFilter, trendFormat;
  
//   switch(range) {
//     case 'day':
//       dateFilter = "DATE(Date) = CURDATE()";
//       trendsDateFilter = "DATE(Date) = CURDATE()";
//       trendFormat = "%H:00"; // Show hours for daily view
//       break;
//     case 'month':
//       dateFilter = "MONTH(Date) = MONTH(CURDATE()) AND YEAR(Date) = YEAR(CURDATE())";
//       trendsDateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)";
//       trendFormat = "%b %d"; // e.g., "May 05"
//       break;
//     case 'all':
//       dateFilter = "1=1"; // No filter
//       trendsDateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)";
//       trendFormat = "%M %Y"; // e.g., "May 2026"
//       break;
//     case 'week':
//     default:
//       dateFilter = "YEARWEEK(Date, 1) = YEARWEEK(CURDATE(), 1)";
//       trendsDateFilter = "Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
//       trendFormat = "%a"; // e.g., "Mon", "Tue"
//   }

//   const queries = {
//     // FIXED KPI: Added overall totals and fixed percentage math
//     kpis: `
//     SELECT 
//       COUNT(*) as totalInPeriod,
//       (SELECT COUNT(*) FROM patient) as overallPatients,
//       (SELECT COUNT(*) FROM doctor) as overallDoctors,
//       (SELECT COUNT(*) FROM appointment) as overallAppointments,
//       ROUND(IFNULL(SUM(Status = 'Completed') / NULLIF(COUNT(*), 0) * 100, 0), 1) as completionRate,
//       ROUND(IFNULL(SUM(Status = 'Cancelled') / NULLIF(COUNT(*), 0) * 100, 0), 1) as cancellationRate,
//       -- NEW: Schedule Utilization (Filled vs empty slots for the whole hospital)
//       ROUND(IFNULL(COUNT(*) * 100 / NULLIF(
//         (SELECT COUNT(*) FROM availability) * CASE 
//           WHEN '${range}' = 'month' THEN 4 
//           WHEN '${range}' = 'all' THEN 52 
//           ELSE 1 
//         END, 0
//       ), 0), 1) as scheduleUtilization
//     FROM appointment WHERE ${dateFilter}
//   `,

//     // TRENDS: Formatted labels to avoid "0000" strings
//     trends: `
//       SELECT 
//         DATE_FORMAT(Date, '${trendFormat}') as label,
//         COUNT(*) as total,
//         SUM(Status='Completed') as completed
//       FROM appointment
//       WHERE ${trendsDateFilter}
//       GROUP BY label
//       ORDER BY MIN(Date)
//     `,

//     doctors: `
//     SELECT 
//       CONCAT(d.FirstName, ' ', d.LastName) as name,
//       COUNT(DISTINCT CASE WHEN ${dateFilter} THEN a.AppointmentID END) as totalAppointments,
//       ROUND(IFNULL(SUM(CASE WHEN a.Status = 'Cancelled' AND ${dateFilter} THEN 1 ELSE 0 END) / NULLIF(COUNT(DISTINCT a.AppointmentID), 0) * 100, 0), 1) as cancelRate,
//       d.AverageRating as rating,
//       -- IMPROVED UTILIZATION LOGIC:
//       ROUND(
//         IFNULL(
//           COUNT(DISTINCT CASE WHEN ${dateFilter} THEN a.AppointmentID END) * 100 / 
//           NULLIF(
//             av.totalWeeklySlots * CASE 
//               WHEN '${range}' = 'month' THEN 4 
//               WHEN '${range}' = 'all' THEN 52 
//               ELSE 1 
//             END, 0
//           ), 0
//         ), 0
//       ) as utilization
//     FROM doctor d
//     LEFT JOIN appointment a ON d.DoctorID = a.DoctorID
//     LEFT JOIN (
//       SELECT DoctorID, COUNT(*) AS totalWeeklySlots 
//       FROM availability 
//       GROUP BY DoctorID
//     ) av ON av.DoctorID = d.DoctorID
//     GROUP BY d.DoctorID 
//     ORDER BY totalAppointments DESC
//   `,

//     peakHours: `
//       SELECT DATE_FORMAT(StartTime, '%H:00') as hourLabel, COUNT(*) as count
//       FROM appointment WHERE Status != 'Cancelled' AND ${dateFilter}
//       GROUP BY hourLabel ORDER BY hourLabel ASC
//     `,

//     peakDays: `
//       SELECT DAYNAME(Date) as day, COUNT(*) as count, WEEKDAY(Date) as idx
//       FROM appointment WHERE Status != 'Cancelled' AND ${dateFilter}
//       GROUP BY day, idx ORDER BY idx
//     `,

//     weeklyComparison: `
//       SELECT 
//         SUM(Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS thisWeek,
//         SUM(Date BETWEEN DATE_SUB(CURDATE(), INTERVAL 14 DAY) AND DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS lastWeek
//       FROM appointment
//     `,

//     riskyDoctors: `
//       SELECT CONCAT(d.FirstName, ' ', d.LastName) as name,
//       ROUND(IFNULL(SUM(a.Status='Cancelled') / NULLIF(COUNT(a.AppointmentID),0) * 100, 0), 1) as cancelRate
//       FROM doctor d
//       LEFT JOIN appointment a ON d.DoctorID = a.DoctorID
//       GROUP BY d.DoctorID HAVING cancelRate > 20
//     `
//   };

//   // Promise-based execution (Cleaner than nesting)
//   const promiseQuery = (q) => new Promise((res, rej) => db.query(q, (err, data) => err ? rej(err) : res(data)));

//   Promise.all([
//     promiseQuery(queries.kpis),
//     promiseQuery(queries.trends),
//     promiseQuery(queries.doctors),
//     promiseQuery(queries.peakHours),
//     promiseQuery(queries.peakDays),
//     promiseQuery(queries.weeklyComparison),
//     promiseQuery(queries.riskyDoctors)
//   ]).then(([k, t, d, p, pd, w, r]) => {
//     res.json({ kpis: k[0], trends: t, doctors: d, peak: p, peakDays: pd, weeklyComparison: w[0], insights: r });
//   }).catch(err => res.status(500).json(err));
// });



//user management codes


// 2. Get patients with core identity details



app.get("/admin/patients", (req, res) => {
  const sql = `
      SELECT 
        u.UserID, u.AccountStatus, u.Email,
        p.PatientID, p.FirstName, p.LastName, p.Gender, p.DateOfBirth,p.ProfilePhoto AS ProfilePhoto
      FROM users u 
      JOIN patient p ON u.UserID = p.UserID 
      WHERE u.Role = 'Patient'`;
  db.query(sql, (err, results) => {
      if (err) return res.status(500).send(err);
      res.json(results);
  });
});

// 3. Add Doctor (FirstName used as Username)
app.post("/admin/doctors", (req, res) => {
  const { 
      FirstName, LastName, Email, Password, DepartmentID, Specialization,
      Gender, ClinicLocation, LanguageSpoken, YearsOfExperience 
  } = req.body;

  // 1. Insert into 'users' table using PasswordHash
  const userSql = `INSERT INTO users (Username, Email, PasswordHash, Role, AccountStatus, verified) 
                   VALUES (?, ?, ?, 'Doctor', 'Active', 1)`;
  
  // Using FirstName as Username as per your previous logic
  db.query(userSql, [FirstName, Email, Password], (err, userResult) => {
      if (err) {
          console.error("User Table Error:", err);
          return res.status(500).json({ error: "Failed to create user account" });
      }

      const userID = userResult.insertId;

      // 2. Insert into 'doctor' table
      const doctorSql = `INSERT INTO doctor 
          (UserID, FirstName, LastName, DepartmentID, Specialization, Gender, 
           ClinicLocation, LanguageSpoken, YearsOfExperience, AvailabilityStatus) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Enabled')`;

      const values = [
          userID, FirstName, LastName, DepartmentID, Specialization, Gender || 'Other', 
          ClinicLocation, LanguageSpoken, YearsOfExperience || 0
      ];

      db.query(doctorSql, values, (err) => {
          if (err) {
              console.error("Doctor Table Error:", err);
              return res.status(500).json({ error: "Failed to create doctor profile" });
          }
          res.json({ success: true, message: "Doctor registered successfully" });
      });
  });
});

// FETCH DEPARTMENTS - Check if table is "department" or "departments"
app.get("/admin/departments", (req, res) => {
  // FIX: Changed table name to department based on your provided code
  const sql = "SELECT DepartmentID, Name FROM department";
  db.query(sql, (err, results) => {
      if (err) {
          console.error("SQL ERROR in Departments:", err);
          return res.status(500).json({ error: "DB Error" });
      }
      res.json(results);
  });
});

// DOCTOR FETCH - Ensure the columns match your DB exactly
app.get("/admin/doctors", (req, res) => {
  const sql = `
      SELECT 
          u.UserID, u.Email, u.AccountStatus, 
          d.DoctorID, d.FirstName, d.LastName, d.Specialization, 
          d.AvailabilityStatus, d.ClinicLocation, d.LanguageSpoken, d.YearsOfExperience,d.ProfilePhoto AS ProfilePhoto
      FROM users u 
      JOIN doctor d ON u.UserID = d.UserID 
      WHERE u.Role = 'Doctor'`;
  db.query(sql, (err, results) => {
      if (err) {
          console.error("SQL ERROR in Doctors:", err);
          return res.status(500).json({ error: "Failed to fetch doctors" });
      }
      res.json(results);
  });
});

// 3. Update Doctor Status (Handles both Account and Availability)
// Update Doctor Status
app.post("/admin/doctors/:id/status", (req, res) => {
  const { id } = req.params; // This is DoctorID
  const { AccountStatus, AvailabilityStatus } = req.body;

  if (AccountStatus) {
      // Updates AccountStatus in your 'users' table via a JOIN
      const sql = `UPDATE users u JOIN doctor d ON u.UserID = d.UserID 
                   SET u.AccountStatus = ? WHERE d.DoctorID = ?`;
      db.query(sql, [AccountStatus, id], (err) => {
          if (err) return res.status(500).send(err);
          res.json({ message: "Account status updated" });
      });
  } else if (AvailabilityStatus) {
      const sql = `UPDATE doctor SET AvailabilityStatus = ? WHERE DoctorID = ?`;
      db.query(sql, [AvailabilityStatus, id], (err) => {
          if (err) return res.status(500).send(err);
          res.json({ message: "Visibility updated" });
      });
  }
});

// Update Patient Status
app.post("/admin/patients/:id/status", (req, res) => {
  const { id } = req.params; // This is PatientID
  const { AccountStatus } = req.body;

  const sql = `UPDATE users u JOIN patient p ON u.UserID = p.UserID 
               SET u.AccountStatus = ? WHERE p.PatientID = ?`;
  db.query(sql, [AccountStatus, id], (err) => {
      if (err) return res.status(500).send(err);
      res.json({ message: "Patient status updated" });
  });
});

// 4. Update Patient Status
// Update Patient Status
app.post("/admin/patients/:id/status", (req, res) => {
    const { id } = req.params; // This is PatientID
    const { AccountStatus } = req.body;

    const sql = `UPDATE users u JOIN patient p ON u.UserID = p.UserID 
                 SET u.AccountStatus = ? WHERE p.PatientID = ?`;
    db.query(sql, [AccountStatus, id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Patient status updated" });
    });
});




// Get Full Doctor Schedule (Appointments + Unavailability + Weekly Template)
app.get('/admin/doctor-schedule/:doctorId', (req, res) => {
  const { doctorId } = req.params;

  // 1. Appointments Query
  const apptSql = `
      SELECT a.AppointmentID, p.FirstName, p.LastName, a.Status, 
             DATE_FORMAT(a.Date, '%Y-%m-%d') as DateOnly, a.StartTime, a.EndTime 
      FROM appointment a
      JOIN patient p ON a.PatientID = p.PatientID
      WHERE a.DoctorID = ? AND a.Status != 'Cancelled'`;

  db.query(apptSql, [doctorId], (err, appts) => {
      if (err) return res.status(500).send(err);

      // 2. Unavailability (Off-days) Query
      const offSql = `SELECT UnavailabilityID, DATE_FORMAT(UnavailableDate, '%Y-%m-%d') as DateOnly, 
                             StartTime, EndTime, Reason FROM unavailability WHERE DoctorID = ?`;

      db.query(offSql, [doctorId], (err, offDays) => {
          if (err) return res.status(500).send(err);

          // 3. Weekly Availability Template Query
          const weeklySql = `SELECT AvailabilityID, DayOfWeek, StartTime, EndTime 
                             FROM availability WHERE DoctorID = ? ORDER BY FIELD(DayOfWeek, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')`;

          db.query(weeklySql, [doctorId], (err, weekly) => {
              if (err) return res.status(500).send(err);

              res.json({
                  appointments: appts,
                  offDays: offDays,
                  weekly: weekly
              });
          });
      });
  });
});


// admin/patient-history-route.js

app.get('/admin/patient-appointments', (req, res) => {
  // This query fetches patient info, joined with their appointments, 
  // the doctor they saw, and the payment status.
  const sql = `
      SELECT 
          p.PatientID, p.FirstName as pfname, p.LastName as plname,
          a.AppointmentID, a.Date, a.StartTime, a.Status, a.Title, a.FinalDiagnosis,
          d.FirstName as dfname, d.LastName as dlname,
          dept.Name as DepartmentName,
          pay.Amount, pay.Status as PaymentStatus
      FROM patient p
      LEFT JOIN appointment a ON p.PatientID = a.PatientID
      LEFT JOIN doctor d ON a.DoctorID = d.DoctorID
      LEFT JOIN department dept ON d.DepartmentID = dept.DepartmentID
      LEFT JOIN payment pay ON a.PaymentID = pay.PaymentID
      WHERE a.IsDeleted = 0 OR a.IsDeleted IS NULL
      ORDER BY p.LastName ASC, a.Date DESC`;

  db.query(sql, (err, results) => {
      if (err) return res.status(500).send(err);
      
      // Group the data by PatientID in JavaScript for easier React mapping
      const groupedData = results.reduce((acc, curr) => {
          const { PatientID, pfname, plname, ...appointment } = curr;
          if (!acc[PatientID]) {
              acc[PatientID] = { 
                  id: PatientID, 
                  name: `${pfname} ${plname}`, 
                  appointments: [] 
              };
          }
          if (appointment.AppointmentID) {
              acc[PatientID].appointments.push(appointment);
          }
          return acc;
      }, {});

      res.json(Object.values(groupedData));
  });
});


// Secure Route: Queries database for the authenticated user's email
// POST: Authenticated Priority Support Ticket
app.post("/contact-auth", (req, res) => {

  const { userId, role, subject, message } = req.body;
  

  // Validation Check
  if (!userId || !role || !subject || !message) {
    return res.status(400).json({ success: false, message: "Missing required tracking parameters." });
  }

  // Your conditional query logic
  const sql = `
    SELECT 
      u.Email,
      CASE 
        WHEN ? = 'Patient' THEN CONCAT(p.FirstName, ' ', p.LastName)
        WHEN ? = 'Doctor' THEN CONCAT(d.FirstName, ' ', d.LastName)
        ELSE 'CuraAI User'
      END AS FullName
    FROM users u
    LEFT JOIN patient p ON u.UserID = p.UserID AND ? = 'Patient'
    LEFT JOIN doctor d ON u.UserID = d.UserID AND ? = 'Doctor'
    WHERE u.UserID = ?
    LIMIT 1;
  `;


  db.query(sql, [role, role, role, role, userId], (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Internal server registry validation failed." });
    }


    if (results.length === 0) {
      return res.status(404).json({ success: false, message: "Authenticated user record could not be found." });
    }

    const { Email, FullName } = results[0];
    // Setup Nodemailer transporter mirroring your structural config
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
      }
    });

    // Email structure formatting details elegantly for the Helpdesk
    const mailOptions = {
      from: `"${FullName} (${role})" <${process.env.GMAIL_USER}>`, 
      to: process.env.GMAIL_USER, 
      replyTo: Email, 
      subject: `[Priority Support Ticket] - ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #334155; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #ffffff;">
          <h2 style="color: #10b981; margin-bottom: 4px; font-weight: 800;">CuraAI Support</h2>
          <p style="font-size: 12px; color: #94a3b8; text-transform: uppercase; margin-top: 0; font-weight: bold;">Priority Support Portal</p>
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 16px 0;" />
          
          <table style="width: 100%; font-size: 14px; margin-bottom: 20px;">
            <tr>
              <td style="font-weight: bold; width: 120px; color: #64748b; padding: 4px 0;">Sender Account:</td>
              <td style="color: #1e293b; font-weight: 600;">${FullName}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; color: #64748b; padding: 4px 0;">Portal Role:</td>
              <td><span style="background-color: #111816; color: #34d399; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: bold;">${role}</span></td>
            </tr>
            <tr>
              <td style="font-weight: bold; color: #64748b; padding: 4px 0;">System Email:</td>
              <td><a href="mailto:${Email}" style="color: #10b981; text-decoration: none;">${Email}</a></td>
            </tr>
            <tr>
              <td style="font-weight: bold; color: #64748b; padding: 4px 0;">System User ID:</td>
              <td style="color: #64748b; font-family: monospace;">#UID-${userId}</td>
            </tr>
          </table>
          
          <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 16px; border-radius: 4px; margin-top: 16px;">
            <p style="margin: 0 0 8px 0; font-weight: bold; color: #1e293b; font-size: 15px;">Subject: ${subject}</p>
            <p style="margin: 0; color: #334155; white-space: pre-line; font-size: 14px;">${message}</p>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
          <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">This transmission is securely encrypted and routed directly from the user's dashboard account.</p>
        </div>
      `
    };
    // Dispatching email via Transporter
    transporter.sendMail(mailOptions, (mailErr, info) => {
      if (mailErr) {
       
        return res.status(500).json({ success: false, message: "Failed to dispatch email notification message." });
      }

      res.status(200).json({ success: true, message: "Support ticket registered and sent successfully!" });
    });
  });
});