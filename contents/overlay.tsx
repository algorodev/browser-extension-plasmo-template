import type { PlasmoCSConfig } from "plasmo"

// Tell Plasmo which pages to inject this script on
export const config: PlasmoCSConfig = {
  matches: ["https://*/*"],
  all_frames: false,
}

// A simple example: highlight all links on the page when the extension is active
function highlightLinks() {
  const links = document.querySelectorAll<HTMLAnchorElement>("a[href]")
  links.forEach((link) => {
    link.style.outline = "2px solid #6366f1"
    link.style.outlineOffset = "2px"
  })
}

// Check whether the extension is enabled before running
chrome.runtime.sendMessage({ type: "GET_STATUS" }, (response) => {
  if (response?.enabled) {
    highlightLinks()
  }
})

export {}
