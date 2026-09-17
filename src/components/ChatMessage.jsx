import { useTheme } from "../context/ThemeContext";

export default function ChatMessage({ role, text }) {
  const { darkMode } = useTheme();

  const isAI = role === "ai";

  return (
    <div
      className={`
        flex
        items-start
        gap-3
        ${isAI ? "justify-start" : "justify-end"}
      `}
    >
      {isAI && (
        <div
          className={`
            w-10
            h-10
            rounded-full
            flex
            items-center
            justify-center
            text-lg
            ${
              darkMode
                ? "bg-blue-900"
                : "bg-blue-100"
            }
          `}
        >
          🤖
        </div>
      )}

      <div
        className={`
          max-w-[80%]
          rounded-2xl
          p-4
          shadow-sm
          ${
            isAI
              ? darkMode
                ? "bg-blue-950 text-blue-100 border border-blue-800 rounded-tl-none"
                : "bg-blue-50 text-slate-700 rounded-tl-none"
              : darkMode
                ? "bg-zinc-800 text-white border border-zinc-700 rounded-tr-none"
                : "bg-gray-100 text-slate-700 rounded-tr-none"
          }
        `}
      >
        <p
          className={`
            text-sm
            font-bold
            ${
              isAI
                ? darkMode
                  ? "text-blue-300"
                  : "text-blue-700"
                : darkMode
                  ? "text-slate-200"
                  : "text-slate-700"
            }
          `}
        >
          {isAI ? "AI Assistant" : "You"}
        </p>

        <p className="mt-2 leading-relaxed">
          {text}
        </p>
      </div>

      {!isAI && (
        <div
          className={`
            w-10
            h-10
            rounded-full
            flex
            items-center
            justify-center
            text-lg
            ${
              darkMode
                ? "bg-zinc-700"
                : "bg-gray-200"
            }
          `}
        >
          👤
        </div>
      )}
    </div>
  );
}