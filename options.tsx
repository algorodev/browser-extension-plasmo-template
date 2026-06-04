import { useEffect, useState } from "react"
import "./style.css"

function OptionsPage() {
  const [apiKey, setApiKey] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    chrome.storage.sync.get(["apiKey"], (result) => {
      if (result.apiKey) setApiKey(result.apiKey)
    })
  }, [])

  function handleSave() {
    chrome.storage.sync.set({ apiKey }, () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Settings</h1>
      <div className="flex flex-col gap-2 mb-4">
        <label className="text-sm font-medium text-gray-700" htmlFor="apiKey">
          API Key
        </label>
        <input
          id="apiKey"
          type="password"
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-..."
        />
      </div>
      <button
        className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg"
        onClick={handleSave}
      >
        {saved ? "Saved!" : "Save"}
      </button>
    </div>
  )
}

export default OptionsPage
