import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Temporary in-memory employee storage
let employees = [
  {
    id: 1,
    name: "Arun Kumar",
    email: "arun@gmail.com",
    department: "IT",
    position: "Developer",
    salary: 30000
  },
  {
    id: 2,
    name: "Priya",
    email: "priya@gmail.com",
    department: "HR",
    position: "HR Executive",
    salary: 25000
  }
];

let nextId = 3;

// Test API
app.get("/", (req, res) => {
  res.send("Employee Management API is running!");
});

// Get all employees
app.get("/api/employees", (req, res) => {
  res.json(employees);
});

// Add employee
app.post("/api/employees", (req, res) => {
  const { name, email, department, position, salary } = req.body;

  if (!name || !email || !department || !position || salary === undefined || salary === "") {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {
    return res.status(400).json({
      message: "Enter a valid salary"
    });
  }

  const employee = {
    id: nextId++,
    name: name.trim(),
    email: email.trim(),
    department: department.trim(),
    position: position.trim(),
    salary: Number(salary)
  };

  employees.push(employee);

  res.status(201).json(employee);
});

// Update employee
app.put("/api/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = employees.findIndex(emp => emp.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  const { name, email, department, position, salary } = req.body;

  if (!name?.trim() || !email?.trim() ||
      !department?.trim() || !position?.trim() ||
      salary === undefined || salary === "") {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  if (!Number.isFinite(Number(salary)) || Number(salary) < 0) {
    return res.status(400).json({
      message: "Enter a valid salary"
    });
  }

  employees[index] = {
    id,
    name: name.trim(),
    email: email.trim(),
    department: department.trim(),
    position: position.trim(),
    salary: Number(salary)
  };

  res.json(employees[index]);
});

// Delete employee
app.delete("/api/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const exists = employees.some(emp => emp.id === id);

  if (!exists) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  employees = employees.filter(emp => emp.id !== id);

  res.json({
    message: "Employee deleted successfully"
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});