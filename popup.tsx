import { useState } from "react"
import "./style.css"

function IndexPopup() {
  const [count, setCount] = useState(0)

  return (
    <div className="flex flex-col items-center gap-3 p-4 w-64">
      <h2 className="text-lg font-semibold text-gray-800">My Extension</h2>
      <p className="text-sm text-gray-500">
        Clicked {count} time{count !== 1 ? "s" : ""}
      </p>
      <button
        className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg w-full"
        onClick={() => setCount((c) => c + 1)}
      >
        Click me
      </button>
      <a
        href="#"
        className="text-xs text-indigo-500 hover:underline"
        onClick={(e) => {
          e.preventDefault()
          chrome.runtime.openOptionsPage()
        }}
      >
        Options
      </a>
    </div>
  )
}

export default IndexPopup
