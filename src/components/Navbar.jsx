import {
  Menu,
  Bell,
  LogOut,
  UserCircle
} from "lucide-react";

import {
  Sun,
  Moon
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";



export default function Navbar({ onMenuClick }) {


  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const { darkMode, toggleTheme } = useTheme();




  const handleLogout = () => {

    logout();

    navigate("/login");

  };





  return (


    <nav
      className={`
    h-16
    border-b
    shadow-sm
    flex
    items-center
    justify-between
    px-4
    md:px-6
    transition-colors

    ${darkMode
          ? "bg-[#18181b] border-zinc-700 text-white"
          : "bg-white border-slate-200 text-zinc-900"
        }
  `}
    >


      {/* Left Section */}

      <div className="flex items-center gap-4">

        <button

          onClick={onMenuClick}

          className={`
      md:hidden
      p-2
      rounded-lg
      transition

      ${darkMode
              ?
              "hover:bg-zinc-700"
              :
              "hover:bg-slate-100"
            }

    `}

        >
          <Menu size={26} />
        </button>



        <div className="flex items-center gap-2">

          <div className="
      bg-blue-100
      text-blue-600
      p-2
      rounded-xl
    ">

            🏥

          </div>


          <h1 className="
      text-lg
      md:text-xl
      font-bold
      text-blue-600
    ">

            Personal Health Dashboard

          </h1>

        </div>

      </div>







      {/* Right Section */}


      <div className="
        flex
        items-center
        gap-4
      ">



        {/* Notification */}

        <button

          onClick={toggleTheme}

          className={`
    p-2
    rounded-full
    transition

    ${darkMode
              ?
              "hover:bg-zinc-700"
              :
              "hover:bg-slate-100"
            }

  `}

        >

          {
            darkMode
              ?
              <Sun size={22} />
              :
              <Moon size={22} />
          }

        </button>







        {/* User */}


        <div className="
          hidden
          md:flex
          items-center
          gap-3
        ">


          <UserCircle
            size={40}
            className="text-blue-600"
          />


          <div>


            <p className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"}`}>

              Welcome

            </p>



            <p className="font-bold text-sm">

              {user?.email}

            </p>


          </div>


        </div>








        {/* Logout */}


        <button

          onClick={handleLogout}

          className="
            flex
            items-center
            gap-2
            bg-red-500
            hover:bg-red-600
            text-white
            px-3
            py-2
            rounded-lg
            transition
          "

        >

          <LogOut size={18} />


          <span className="hidden md:block">

            Logout

          </span>


        </button>




      </div>



    </nav>


  );

}