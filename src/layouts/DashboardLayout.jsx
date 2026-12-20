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
          ? "bg-[#0B1120] text-slate-100"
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