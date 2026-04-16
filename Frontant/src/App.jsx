import { Routes, Route } from "react-router-dom";
import Layout from "./layout";
import AddStudent from "./AddStudent";
import Attendance from "./Attendance";
import Dashboard from "./Dashboard";
import Home from "./Home";
import About from "./Home/About";
import Lecture from "./Lecture";
import { ThemeProvider } from "./ThemeContext";

// Admin
import AdminLayout from "./Admin/AdminLayout";
import AdminDashboard from "./Admin/AdminDashboard";
import AdminStudents from "./Admin/AdminStudents";
import AdminTeachers from "./Admin/AdminTeachers";
import AdminLectures from "./Admin/AdminLectures";

function App() {
  return (
    <ThemeProvider>
      <Routes>
        {/* Public Layout (with Navbar + Footer) */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/add-student" element={<AddStudent />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/about" element={<About />} />
          <Route path="/lecture" element={<Lecture />} />
        </Route>

        {/* Admin Panel (standalone dark layout — no Navbar/Footer) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="teachers" element={<AdminTeachers />} />
          <Route path="lectures" element={<AdminLectures />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;

