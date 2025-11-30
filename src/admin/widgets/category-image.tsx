import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { DetailWidgetProps } from "@medusajs/framework/types"
import { Container, Heading, Text, Button } from "@medusajs/ui"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../lib/sdk"
import { useState, useRef } from "react"

type AdminCategory = {
  id: string
  name: string
  handle?: string
  metadata?: {
    image_url?: string
  }
}

const CategoryImageWidget = ({ 
  data: category,
}: DetailWidgetProps<AdminCategory>) => {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  // Use the category data directly from props, with optional refresh
  // Hooks must be called before any conditional returns
  const { data: queryResult, isLoading } = useQuery({
    queryFn: async () => {
      if (!category?.id) {
        return null
      }
      try {
        // Try to retrieve fresh category data
        const result = await sdk.admin.productCategory.retrieve(category.id)
        return result
      } catch (error) {
        // If retrieval fails, just use the category from props
        console.error("Error fetching category:", error)
        return { product_category: category }
      }
    },
    queryKey: [["category", category?.id]],
    enabled: !!category?.id,
    // Use stale data immediately
    staleTime: Infinity,
  })

  // Handle case where category might not be passed (after hooks)
  if (!category || !category.id) {
    return null
  }

  // Get category data from query result or fallback to props
  const categoryData = (queryResult?.product_category || category) as AdminCategory
  const imageUrl = (categoryData?.metadata as any)?.image_url || ""

  // Don't show loading state, just use the category from props immediately
  // if (isLoading) {
  //   return (
  //     <Container className="divide-y p-0">
  //       <div className="px-6 py-4">
  //         <Text size="small">Loading...</Text>
  //       </div>
  //     </Container>
  //   )
  // }

  const uploadFileMutation = useMutation({
    mutationFn: async (file: File) => {
      setUploading(true)
      try {
        // Create FormData for file upload
        const formData = new FormData()
        formData.append("files", file)

        // Get base URL from environment or use relative path
        const baseUrl = import.meta.env.VITE_BACKEND_URL || ""
        const uploadUrl = `${baseUrl}/admin/uploads`

        // Upload file using Medusa file API
        const uploadResponse = await fetch(uploadUrl, {
          method: "POST",
          body: formData,
          credentials: "include",
        })

        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text()
          throw new Error(`File upload failed: ${errorText}`)
        }

        const uploadData = await uploadResponse.json()
        // Handle different response formats
        const uploadedFile = 
          uploadData.files?.[0] || 
          uploadData.uploads?.[0] || 
          uploadData.upload || 
          uploadData

        const fileUrl = uploadedFile?.url || uploadedFile?.file?.url

        if (!fileUrl) {
          console.error("Upload response:", uploadData)
          throw new Error("No file URL returned from upload")
        }

        // Update category metadata with image URL
        const currentMetadata = (categoryData.metadata as any) || {}
        const updatedMetadata = {
          ...currentMetadata,
          image_url: fileUrl,
        }

        // Update category
        try {
          await sdk.admin.productCategory.update(category.id, {
            metadata: updatedMetadata,
          } as any)
        } catch (error) {
          console.error("Error updating category:", error)
          throw error
        }

        return fileUrl
      } finally {
        setUploading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [["category", category.id]] })
    },
  })

  const removeImageMutation = useMutation({
    mutationFn: async () => {
      const currentMetadata = (categoryData.metadata as any) || {}
      const updatedMetadata = {
        ...currentMetadata,
        image_url: undefined,
      }

      try {
        await sdk.admin.productCategory.update(category.id, {
          metadata: updatedMetadata,
        } as any)
      } catch (error) {
        console.error("Error updating category:", error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [["category", category.id]] })
    },
  })

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file")
        return
      }

      // Validate file size (e.g., max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB")
        return
      }

      uploadFileMutation.mutate(file)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveImage = () => {
    if (confirm("Are you sure you want to remove this image?")) {
      removeImageMutation.mutate()
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Category Image</Heading>
      </div>
      <div className="px-6 py-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: "none" }}
        />

        {imageUrl ? (
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <img
                src={imageUrl}
                alt={categoryData.name || "Category"}
                className="w-32 h-32 object-cover rounded border"
              />
              <div className="flex-1 space-y-2">
                <Text size="small" className="text-ui-fg-subtle">
                  Current category image
                </Text>
                <div className="flex gap-2">
                  <Button
                    onClick={handleUploadClick}
                    variant="secondary"
                    size="small"
                    disabled={uploading || uploadFileMutation.isPending}
                  >
                    {uploading || uploadFileMutation.isPending
                      ? "Uploading..."
                      : "Change Image"}
                  </Button>
                  <Button
                    onClick={handleRemoveImage}
                    variant="secondary"
                    size="small"
                    disabled={removeImageMutation.isPending}
                  >
                    {removeImageMutation.isPending ? "Removing..." : "Remove"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Text size="small" className="text-ui-fg-subtle">
              No image uploaded for this category
            </Text>
            <Button
              onClick={handleUploadClick}
              variant="secondary"
              disabled={uploading || uploadFileMutation.isPending}
            >
              {uploading || uploadFileMutation.isPending
                ? "Uploading..."
                : "Upload Image"}
            </Button>
          </div>
        )}

        {(uploadFileMutation.isError || removeImageMutation.isError) && (
          <div className="mt-4">
            <Text size="small" className="text-red-500">
              {uploadFileMutation.error instanceof Error
                ? uploadFileMutation.error.message
                : removeImageMutation.error instanceof Error
                ? removeImageMutation.error.message
                : "An error occurred"}
            </Text>
          </div>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product_category.details.after",
})

export default CategoryImageWidget

