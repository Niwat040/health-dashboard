import { Component } from "react";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

import { useTheme } from "../context/ThemeContext";

// fallback เป็น function component เพื่อใช้ useTheme ของโปรเจกต์ (ไม่ใช้ dark: variants)
function ErrorFallback({ error, onReset }) {
  const { darkMode } = useTheme();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div
        className={`w-full max-w-lg rounded-2xl border p-8 text-center ${
          darkMode
            ? "bg-slate-900 border-slate-700 text-white"
            : "bg-white border-slate-200 text-slate-900 shadow-sm"
        }`}
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle size={28} />
        </div>

        <h1 className="text-xl font-bold">
          เกิดข้อผิดพลาดในการแสดงผล
        </h1>

        <p
          className={`mt-2 text-sm ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          หน้านี้พบปัญหาในการทำงาน ข้อมูลของคุณยังปลอดภัย
          ลองโหลดส่วนนี้อีกครั้งหรือกลับไปหน้าหลัก
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={onReset}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              darkMode
                ? "bg-slate-800 hover:bg-slate-700"
                : "bg-slate-100 hover:bg-slate-200"
            }`}
          >
            <RefreshCw size={16} />
            ลองอีกครั้ง
          </button>

          <button
            onClick={() => window.location.assign("/")}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Home size={16} />
            กลับหน้าหลัก
          </button>
        </div>

        {error?.message ? (
          <details className="mt-6 text-left">
            <summary
              className={`cursor-pointer text-xs ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              รายละเอียดทางเทคนิค
            </summary>
            <pre
              className={`mt-2 overflow-x-auto rounded-lg p-3 text-xs ${
                darkMode
                  ? "bg-zinc-800 text-red-300"
                  : "bg-slate-50 text-red-600"
              }`}
            >
              {error.message}
            </pre>
          </details>
        ) : null}
      </div>
    </div>
  );
}

export default class ErrorBoundary extends Component {
  state = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error);
    console.error("Component stack:", errorInfo?.componentStack || "n/a");
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          onReset={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}
