import { Card } from "./ui";
import { useTheme } from "../context/ThemeContext";


export default function SummaryCard({
  title,
  value,
  unit,
  icon,
  color = "bg-blue-100",
  trend,
  updatedAt,
  className = "",
}) {

  const { darkMode } = useTheme();


  return (

    <Card

      className={`
        hover:shadow-lg
        transition-all
        duration-300
        ${className}
      `}

    >

      <div className="flex items-start justify-between gap-4">

        <div className="flex-1">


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



          <div className="mt-2 flex items-end gap-1">

            <h2 className="text-3xl font-bold">

              {value}

            </h2>



            {unit && (

              <span
                className={`
                  mb-1
                  text-base

                  ${
                    darkMode
                    ?
                    "text-gray-400"
                    :
                    "text-gray-500"
                  }

                `}
              >

                {unit}

              </span>

            )}

          </div>




          {trend && (

            <p className="
              mt-3
              text-sm
              font-medium
              text-green-500
            ">

              {trend}

            </p>

          )}





          {updatedAt && (

            <p
              className={`
                mt-1
                text-xs

                ${
                  darkMode
                  ?
                  "text-gray-500"
                  :
                  "text-gray-400"
                }

              `}
            >

              {updatedAt}

            </p>

          )}



        </div>




        <div

          className={`
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-2xl

            ${color}

          `}

        >

          {icon}

        </div>



      </div>


    </Card>

  );
}