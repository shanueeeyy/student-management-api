const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
// Render provides the PORT environment variable
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies and enable CORS
app.use(express.json());
app.use(cors());

const dataPath = path.join(__dirname, 'data', 'students.json');

// Helper function to read students data
const getStudents = () => {
    const jsonData = fs.readFileSync(dataPath);
    return JSON.parse(jsonData);
};

// Helper function to save students data
const saveStudents = (data) => {
    const stringifyData = JSON.stringify(data, null, 2);
    fs.writeFileSync(dataPath, stringifyData);
};

// --- API ENDPOINTS ---

// GET: /api/students - Get all students
app.get('/api/students', (req, res) => {
    try {
        const students = getStudents();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error reading student data." });
    }
});

// POST: /api/students - Add a new student
app.post('/api/students', (req, res) => {
    try {
        const { name, age, course, year } = req.body;

        // Validation
        if (!name || !course || !year) {
            return res.status(400).json({ message: "Name, course, and year are required fields." });
        }
        if (isNaN(age) || Number(age) <= 0) {
            return res.status(400).json({ message: "Age must be a valid number greater than 0." });
        }

        const students = getStudents();

        const newStudent = {
            id: Date.now(), // Simple unique ID
            name,
            age: Number(age),
            course,
            year,
            status: req.body.status || "active", // Default status to "active"
        };

        students.push(newStudent);
        saveStudents(students);

        res.status(201).json({ message: "Student added successfully!", student: newStudent });

    } catch (error) {
        res.status(500).json({ message: "Error saving student data." });
    }
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});