import type { PlasmoMessaging } from "@plasmohq/messaging"

// Runs as a Manifest V3 service worker
export {}

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("Extension installed")
    chrome.storage.sync.set({ apiKey: "", enabled: true })
  }
})

// Listen for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_STATUS") {
    chrome.storage.sync.get(["enabled"], (result) => {
      sendResponse({ enabled: result.enabled ?? true })
    })
    return true // keep the message channel open for async response
  }
})
