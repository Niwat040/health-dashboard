import { Routes, Route, Navigate } from "react-router-dom";


import DashboardLayout from "../layouts/DashboardLayout";


import Dashboard from "../pages/Dashboard";
import HealthRecords from "../pages/HealthRecords";
import Analytics from "../pages/Analytics";
import MedicalHistory from "../pages/MedicalHistory";
import Medications from "../pages/Medications";
import Appointments from "../pages/Appointments";
import AIAssistant from "../pages/AIAssistant";
import Profile from "../pages/Profile";
import Settings from "../pages/Settings";
import Login from "../pages/Login";
import Register from "../pages/Register";
import MentalHealth from "../pages/MentalHealth";


import ProtectedRoute from "./ProtectedRoute";



export default function AppRoutes() {


  return (


    <Routes>


      {/* Public Routes */}


      <Route

        path="/login"

        element={<Login />}

      />



      <Route

        path="/register"

        element={<Register />}

      />







      {/* Protected Routes */}



      <Route

        element={

          <ProtectedRoute>

            <DashboardLayout />

          </ProtectedRoute>

        }

      >



        <Route

          path="/"

          element={<Dashboard />}

        />



        <Route

          path="/records"

          element={<HealthRecords />}

        />

        <Route

          path="/mental-health"
          element={<MentalHealth />}

        />



        <Route

          path="/analytics"

          element={<Analytics />}

        />



        <Route

          path="/history"

          element={<MedicalHistory />}

        />



        <Route

          path="/medications"

          element={<Medications />}

        />



        <Route

          path="/appointments"

          element={<Appointments />}

        />



        <Route

          path="/assistant"

          element={<AIAssistant />}

        />



        <Route

          path="/profile"

          element={<Profile />}

        />



        <Route

          path="/settings"

          element={<Settings />}

        />



      </Route>






      {/* Unknown URL */}



      <Route

        path="*"

        element={

          <Navigate to="/" />

        }

      />



    </Routes>


  );

}