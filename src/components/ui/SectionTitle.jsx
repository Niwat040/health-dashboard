import { useTheme } from "../../context/ThemeContext";


export default function SectionTitle({
  title,
  subtitle,
  className = ""
}) {

  const { darkMode } = useTheme();


  return (

    <div className={className}>


      <h2 className="text-2xl font-bold">

        {title}

      </h2>



      {subtitle && (

        <p

          className={`
            mt-1

            ${
              darkMode
              ?
              "text-gray-400"
              :
              "text-gray-500"
            }

          `}

        >

          {subtitle}

        </p>

      )}


    </div>

  );
}