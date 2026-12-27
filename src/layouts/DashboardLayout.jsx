import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";


export default function DashboardLayout() {


  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { darkMode } = useTheme();



  return (

    <div
      className={`
    min-h-screen
    h-full
    transition-colors
    ${darkMode
          ? "bg-[#0A110E] bg-[radial-gradient(ellipse_at_top,_rgba(45,90,72,0.22),_transparent_55%)] text-[#F1F5F2]"
          : "bg-[#F4F6F8] text-slate-900"
        }
  `}
    >


      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
      />



      <div className="flex">


        {/* Sidebar */}

        <div
          className={`
            fixed md:static
            top-16 left-0
            z-40
            h-[calc(100vh-4rem)]
            transition-transform
            ${sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
            }
          `}
        >

          <Sidebar
            onClose={() => setSidebarOpen(false)}
          />

        </div>




        {/* Content */}

        <main
          className=" flex-1  min-h-screen p-4 md:p-6 overflow-x-hidden"
        >

          <Outlet />

        </main>



      </div>


    </div>

  );

}