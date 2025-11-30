import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"
import React from "react"

const HideSectionsWidget = () => {
  useEffect(() => {
    const hideSections = () => {
      // Find all headings and check their text content
      const headings = document.querySelectorAll("h1, h2, h3, h4, h5, h6, [role='heading']")
      
      headings.forEach((heading) => {
        const text = heading.textContent?.trim() || ""
        
        // Check if this heading is for Options or Attributes
        if (text === "Options" || text === "Attributes") {
          // Find the parent section/container
          let parent = heading.parentElement
          
          // Traverse up to find the section container
          while (parent && parent !== document.body) {
            // Check if this looks like a section container
            const tagName = parent.tagName.toLowerCase()
            const className = parent.className?.toString() || ""
            
            if (
              tagName === "section" ||
              tagName === "div" ||
              className.includes("section") ||
              className.includes("container") ||
              className.includes("panel")
            ) {
              // Hide this container
              ;(parent as HTMLElement).style.display = "none"
              break
            }
            
            parent = parent.parentElement
          }
        }
      })

      // Also try to find by data attributes or test IDs
      const optionsSection = document.querySelector(
        '[data-testid*="options" i], [data-testid*="Options"], [aria-label*="Options" i]'
      )
      if (optionsSection) {
        const container = optionsSection.closest("section, div[class*='section'], div[class*='container']")
        if (container) {
          ;(container as HTMLElement).style.display = "none"
        }
      }

      const attributesSection = document.querySelector(
        '[data-testid*="attributes" i], [data-testid*="Attributes"], [aria-label*="Attributes" i]'
      )
      if (attributesSection) {
        const container = attributesSection.closest("section, div[class*='section'], div[class*='container']")
        if (container) {
          ;(container as HTMLElement).style.display = "none"
        }
      }
    }

    // Run immediately
    hideSections()

    // Also run after a short delay to catch dynamically loaded content
    const timeoutId = setTimeout(hideSections, 500)

    // Watch for DOM changes
    const observer = new MutationObserver(() => {
      hideSections()
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      clearTimeout(timeoutId)
      observer.disconnect()
    }
  }, [])

  // This widget doesn't render anything visible
  return null
}

export const config = defineWidgetConfig({
  zone: "product.details.before",
})

export default HideSectionsWidget

