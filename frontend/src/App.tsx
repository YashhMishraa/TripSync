import {
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router";

import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import { FavoritesProvider } from "./hooks/useFavorites";

import Profile from "./pages/Profile";

// Existing pages
import Dashboard from "./pages/Dashboard";
import Explore from "./pages/Explore";
import PlanTrip from "./pages/PlanTrip";
import CompareDestinations from "./pages/CompareDestinations";
import MyTrips from "./pages/MyTrips";

// Authentication pages
import Login from "./pages/Login";
import Register from "./pages/Register";



interface AppLayoutProps {
  reduceMotion: boolean;
  onReduceMotionChange: (value: boolean) => void;
}


// Main application layout
function AppLayout({
  reduceMotion,
  onReduceMotionChange,
}: AppLayoutProps) {

  const location = useLocation();

  return (
    <>
      <Navbar
        reduceMotion={reduceMotion}
        onReduceMotionChange={onReduceMotionChange}
      />

      <div key={location.pathname} className="page-enter">
        <Outlet />
      </div>
    </>
  );
}


function App() {

  const [reduceMotion, setReduceMotion] = useState(
    () => localStorage.getItem("tripsync-reduce-motion") === "true"
  );

  useEffect(() => {

    if (reduceMotion) {
      document.documentElement.dataset.reduceMotion = "true";
    } else {
      delete document.documentElement.dataset.reduceMotion;
    }

    localStorage.setItem(
      "tripsync-reduce-motion",
      String(reduceMotion)
    );

  }, [reduceMotion]);


  return (
    <FavoritesProvider>

      <main
        className="min-h-screen bg-cover bg-center bg-fixed p-3 md:p-6"
        style={{
          backgroundImage:
            "linear-gradient(rgba(4,25,25,0.55), rgba(4,25,25,0.65)), url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=2000&q=85')",
        }}
      >

        <div className="mx-auto min-h-screen max-w-[1600px] overflow-hidden rounded-[28px] border border-white/25 bg-[#173B3B]/45 shadow-2xl backdrop-blur-xl">

          <Routes>

            {/* Authentication Pages */}

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />


            {/* Main Application Layout */}

            <Route
              element={
                <AppLayout
                  reduceMotion={reduceMotion}
                  onReduceMotionChange={setReduceMotion}
                />
              }
            >

              {/* Public Pages */}

                <Route path="/explore" element={<Explore />} />

                <Route
                  path="/compare"
                  element={<CompareDestinations />}
                />

                {/* Protected Pages */}

                <Route element={<ProtectedRoute />}>

                  <Route index element={<Dashboard />} />

                  <Route
                      path="/profile"
                      element={<Profile />}
                    />

                  <Route
                    path="/plan-trip"
                    element={<PlanTrip />}
                  />

                  <Route
                    path="/my-trips"
                    element={<MyTrips />}
                  />

                </Route>

            </Route>


            {/* Invalid Routes */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </div>

      </main>

    </FavoritesProvider>
  );
}

export default App;