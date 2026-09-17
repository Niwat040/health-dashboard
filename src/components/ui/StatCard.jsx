import { useTheme } from "../../context/ThemeContext";


export default function StatCard({
  title,
  value,
  icon
}) {

  const { darkMode } = useTheme();


  return (

    <div

      className={`
        rounded-2xl
        shadow
        p-6
        transition-colors

        ${
          darkMode
          ?
          "bg-[#18181b] text-white border border-zinc-700"
          :
          "bg-white text-black"
        }

      `}

    >

      <div className="flex justify-between items-center">


        <div>

          <p
            className={`
              text-sm

              ${
                darkMode
                ?
                "text-gray-400"
                :
                "text-gray-500"
              }

            `}
          >

            {title}

          </p>


          <h3 className="
            text-2xl
            font-bold
            mt-2
          ">

            {value}

          </h3>


        </div>


        <div
          className={`
            ${
              darkMode
              ?
              "text-blue-400"
              :
              "text-blue-600"
            }
          `}
        >

          {icon}

        </div>


      </div>


    </div>

  );
}