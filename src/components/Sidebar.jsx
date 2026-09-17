import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

import {
  LayoutDashboard,
  FileHeart,
  ChartLine,
  History,
  Pill,
  Calendar,
  Bot,
  User,
  Settings,
  X,
  HeartPulse,
  Brain
} from "lucide-react";



const menuItems = [

  {
    name: "Dashboard",
    path: "/",
    icon: <LayoutDashboard size={20} />
  },

  {
    name: "Health Records",
    path: "/records",
    icon: <FileHeart size={20} />
  },

  {
    name: "Mental Health",
    path: "/mental-health",
    icon: <Brain size={20} />
  },

  {
    name: "Analytics",
    path: "/analytics",
    icon: <ChartLine size={20} />
  },

  {
    name: "Medical History",
    path: "/history",
    icon: <History size={20} />
  },

  {
    name: "Medications",
    path: "/medications",
    icon: <Pill size={20} />
  },

  {
    name: "Appointments",
    path: "/appointments",
    icon: <Calendar size={20} />
  },

  {
    name: "AI Assistant",
    path: "/assistant",
    icon: <Bot size={20} />
  },

  {
    name: "Profile",
    path: "/profile",
    icon: <User size={20} />
  },

  {
    name: "Settings",
    path: "/settings",
    icon: <Settings size={20} />
  }

];





export default function Sidebar({ onClose }) {

  const { darkMode } = useTheme();


  return (

    <aside

      className={`w-64 min-h-screen p-5 flex flex-col transition-colors ${darkMode
    ?
    "bg-slate-950 text-white"
    :
    "bg-white text-slate-900 border-r border-slate-200"
}`}

    >



      {/* Mobile Close */}

      <button

        onClick={onClose}

        className="
md:hidden
self-end
mb-4
p-2
rounded-lg
hover:bg-slate-800
"

      >

        <X size={22} />

      </button>







      {/* Logo */}


      <div className="
flex
items-center
gap-3
mb-8
">


        <div className="
bg-blue-600
p-2
rounded-xl
">

          <HeartPulse size={24} />

        </div>



        <div>

          <h2 className="
text-xl
font-bold
">

            Health Care

          </h2>


          <p
            className={`text-xs ${darkMode
              ?
              "text-slate-400"
              :
              "text-slate-500"
              }
`}
          >
            Personal Health
          </p>


        </div>


      </div>








      {/* Menu */}


      <nav className="
space-y-2
flex-1
">


        {

          menuItems.map(item => (


            <NavLink

              key={item.path}

              to={item.path}

              onClick={onClose}


              className={({ isActive }) =>

                `

flex
items-center
gap-3

px-4
py-3

rounded-xl

transition-all
duration-200


${isActive

                  ?

                  "bg-blue-600 text-white shadow-lg shadow-blue-900/30"

                  :

                  darkMode
                    ?
                    "hover:bg-slate-800"
                    :
                    "hover:bg-slate-100"

                }


`

              }


            >


              <div>

                {item.icon}

              </div>


              <span className="font-medium">

                {item.name}

              </span>


            </NavLink>


          ))

        }



      </nav>








      {/* Bottom User Card */}


      <div

        className={`mt-6 rounded-xl p-4 flex items-center gap-3 ${darkMode
          ?
          "bg-slate-800"
          :
          "bg-slate-100"
          }

`}

      >


        <div
          className={`
    w-10
    h-10
    rounded-full
    flex
    items-center
    justify-center

    ${darkMode
              ?
              "bg-blue-900 text-blue-300"
              :
              "bg-blue-100 text-blue-700"
            }
  `}
        >

          👤

        </div>



        <div>

          <p className="font-bold">

            User

          </p>


          <p
            className={`text-xs ${darkMode
              ?
              "text-slate-400"
              :
              "text-slate-500"
              }
`}
          >

            Health Member

          </p>


        </div>


      </div>





    </aside>

  );

}