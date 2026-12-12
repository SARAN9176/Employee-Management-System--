import { useEffect, useState } from "react";
import axios from "axios";
import {
  Users, UserPlus, Search, Pencil, Trash2, X
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/employees";

const initialEmployees = [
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

const emptyForm = {
  name: "",
  email: "",
  department: "",
  position: "",
  salary: ""
};

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [error, setError] = useState("");

  // Load employees (falls back to demo data if backend is unreachable)
  const fetchEmployees = async () => {
    try {
      const response = await axios.get(API);
      setEmployees(Array.isArray(response.data) ? response.data : []);
      setDemoMode(false);
      setError("");
    } catch {
      setEmployees(initialEmployees);
      setDemoMode(true);
      setError("Backend server unreachable — running in Demo Mode (changes stay in browser only).");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      position: form.position.trim(),
      salary: Number(form.salary)
    };

    if (demoMode) {
      if (editingId !== null) {
        setEmployees((prev) =>
          prev.map((emp) => (emp.id === editingId ? { ...emp, ...payload } : emp))
        );
      } else {
        const nextId =
          employees.length > 0 ? Math.max(...employees.map((emp) => emp.id)) + 1 : 1;
        setEmployees((prev) => [...prev, { id: nextId, ...payload }]);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      return;
    }

    try {
      if (editingId !== null) {
        await axios.put(`${API}/${editingId}`, payload);
      } else {
        await axios.post(API, payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong");
    }
  };

  // Edit employee
  const handleEdit = (employee) => {
    setForm({
      name: employee.name ?? "",
      email: employee.email ?? "",
      department: employee.department ?? "",
      position: employee.position ?? "",
      salary: String(employee.salary ?? "")
    });

    setEditingId(employee.id);
    setShowForm(true);
  };

  // Delete employee
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this employee?")) return;

    if (demoMode) {
      setEmployees((prev) => prev.filter((emp) => emp.id !== id));
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      await fetchEmployees();
    } catch {
      alert("Unable to delete employee");
    }
  };

  const filteredEmployees = employees.filter((emp) =>
    [emp.name, emp.email, emp.department, emp.position]
      .some((value) =>
        String(value ?? "").toLowerCase().includes(search.toLowerCase())
      )
  );

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div
          className="logo-wrap"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "24px"
          }}
        >
          <img
            src="./4e6f4143-e841-4876-a29f-6d316a95c696.webp"
            alt="EMS Logo"
            style={{
              width: "38px",
              height: "38px",
              objectFit: "contain",
              borderRadius: "8px"
            }}
          />
          <h2 style={{ margin: 0 }}>EMS<span>.</span></h2>
        </div>

        <div className="side-link active">
          <Users size={19} /> Employees
        </div>
        <p className="side-note">Employee Management</p>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>Employee Management</h2>
            <p>Manage your company employees</p>
          </div>
          <button
            className="add-btn"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
              setShowForm(true);
            }}
          >
            <UserPlus size={18} /> Add Employee
          </button>
        </header>

        {error && <div className="error">{error}</div>}

        <section className="stats">
          <div className="stat-card">
            <Users size={25} />
            <p>Total Employees</p>
            <h2>{employees.length}</h2>
          </div>
          <div className="stat-card">
            <UserPlus size={25} />
            <p>Departments</p>
            <h2>{new Set(employees.map((e) => e.department).filter(Boolean)).size}</h2>
          </div>
        </section>

        <section className="employee-section">
          <div className="section-head">
            <div>
              <h3>All Employees</h3>
              <p>Employee directory</p>
            </div>
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="empty">Loading employees...</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Salary</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td><strong>{emp.name}</strong></td>
                      <td>{emp.email}</td>
                      <td><span className="department">{emp.department}</span></td>
                      <td>{emp.position}</td>
                      <td>₹{Number(emp.salary || 0).toLocaleString("en-IN")}</td>
                      <td>
                        <div className="actions">
                          <button className="edit" onClick={() => handleEdit(emp)}>
                            <Pencil size={17} />
                          </button>
                          <button className="delete" onClick={() => handleDelete(emp.id)}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredEmployees.length === 0 && (
                <p className="empty">No employees found.</p>
              )}
            </div>
          )}
        </section>

        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-head">
                <h3>{editingId !== null ? "Edit Employee" : "Add New Employee"}</h3>
                <button className="close-btn" onClick={closeForm}>
                  <X />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <label>Full Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />

                <label>Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />

                <label>Department</label>
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="Enter department"
                  required
                />

                <label>Position</label>
                <input
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="Enter position"
                  required
                />

                <label>Salary (₹)</label>
                <input
                  name="salary"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="Enter salary"
                  required
                />

                <button className="submit-btn" type="submit">
                  {editingId !== null ? "Update Employee" : "Save Employee"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;