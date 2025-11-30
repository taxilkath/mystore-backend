  # Medusa Admin Widget Injection Guide

## Overview

In Medusa's admin dashboard, you **cannot modify existing widgets directly**. However, you can extend functionality by **injecting new custom widgets** into predefined **injection zones**. This allows you to add new features without altering core components.

## How Widget Injection Works

1. **Injection Zones**: Predefined areas in the admin dashboard where custom widgets can be inserted
2. **Widget Components**: React components that render your custom UI
3. **Widget Configuration**: Specifies which zone(s) to inject the widget into

## Creating a Custom Widget

### Step 1: Create Widget File

Create a new `.tsx` file in the `src/admin/widgets/` directory.

### Step 2: Define Widget Component

Create a React component that represents your widget. For detail pages (like product details), you can access page data through props.

### Step 3: Configure Widget

Export a configuration object using `defineWidgetConfig` from `@medusajs/admin-sdk`:

```tsx
import { defineWidgetConfig } from "@medusajs/admin-sdk"

export const config = defineWidgetConfig({
  zone: "product.details.before", // Injection zone
})
```

## Available Injection Zones

### Product Zones
- `product.details.before` - Top of product details page
- `product.details.after` - Bottom of product details page
- `product.list.before` - Top of products list page
- `product.list.after` - Bottom of products list page

### Order Zones
- `order.details.before` - Top of order details page
- `order.details.after` - Bottom of order details page
- `order.list.before` - Top of orders list page
- `order.list.after` - Bottom of orders list page

### Customer Zones
- `customer.details.before` - Top of customer details page
- `customer.details.after` - Bottom of customer details page
- `customer.list.before` - Top of customers list page
- `customer.list.after` - Bottom of customers list page

### Other Zones
- Additional zones may be available for other entities (collections, promotions, etc.)

> **Note**: For a complete and up-to-date list of all available injection zones, refer to the [Medusa Admin Widgets Documentation](https://docs.medusajs.com/learn/fundamentals/admin/widgets)

## Widget Examples

### Example 1: Simple Widget (No Data)

```tsx
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Heading } from "@medusajs/ui"

const SimpleWidget = () => {
  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">My Custom Widget</Heading>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.after",
})

export default SimpleWidget
```

### Example 2: Detail Page Widget (With Data)

For detail pages, widgets receive a `data` prop containing the page's main data:

```tsx
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { DetailWidgetProps, AdminProduct } from "@medusajs/framework/types"
import { Container, Heading, Text } from "@medusajs/ui"

const ProductInfoWidget = ({ 
  data: product 
}: DetailWidgetProps<AdminProduct>) => {
  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Product Info</Heading>
      </div>
      <div className="px-6 py-4">
        <Text>Product ID: {product.id}</Text>
        <Text>Title: {product.title}</Text>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.before",
})

export default ProductInfoWidget
```

### Example 3: Widget with API Calls

For fetching additional data, use React Query with the admin SDK:

```tsx
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { DetailWidgetProps, AdminProduct } from "@medusajs/framework/types"
import { Container, Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { sdk } from "../lib/sdk"

type AdminProductBrand = AdminProduct & {
  brand?: {
    id: string
    name: string
  }
}

const ProductBrandWidget = ({ 
  data: product,
}: DetailWidgetProps<AdminProduct>) => {
  const { data: queryResult } = useQuery({
    queryFn: () => sdk.admin.product.retrieve(product.id, {
      fields: "+brand.*",
    }),
    queryKey: [["product", product.id]],
  })
  
  const brandName = (queryResult?.product as AdminProductBrand)?.brand?.name

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Brand</Heading>
      </div>
      <div className="px-6 py-4">
        <Text>{brandName || "-"}</Text>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.before",
})

export default ProductBrandWidget
```

## Widget Props

### Detail Widget Props

For widgets injected into detail pages, you receive:

```tsx
interface DetailWidgetProps<T> {
  data: T  // The main entity data (Product, Order, Customer, etc.)
}
```

### List Widget Props

For widgets injected into list pages, props may vary. Check the Medusa documentation for specific list widget prop types.

## UI Components

Medusa provides UI components through `@medusajs/ui`:

- `Container` - Container component with styling
- `Heading` - Heading component
- `Text` - Text component
- `Button` - Button component
- `Input` - Input component
- And more...

Import them like:
```tsx
import { Container, Heading, Text, Button } from "@medusajs/ui"
```

## Admin SDK

Use the admin SDK to make API calls from widgets:

```tsx
import { sdk } from "../lib/sdk"

// Example: Retrieve product with relations
const { data } = await sdk.admin.product.retrieve(productId, {
  fields: "+brand.*,+variants.*",
})

// Example: List orders
const { orders } = await sdk.admin.order.list()
```

## Best Practices

1. **Component Naming**: Use descriptive names for your widget components
2. **File Organization**: Keep widgets in `src/admin/widgets/` directory
3. **UI Consistency**: Use `@medusajs/ui` components for consistent styling
4. **Data Fetching**: Use React Query for async data fetching
5. **Error Handling**: Always handle loading and error states
6. **Type Safety**: Use TypeScript types from `@medusajs/framework/types`

## Testing Widgets

1. Start your Medusa application: `npm run dev` or `medusa develop`
2. Navigate to the relevant page in the admin dashboard
3. Your widget should appear in the specified injection zone

## Current Widget in This Project

You already have a widget at `src/admin/widgets/product-brand.tsx` that:
- Injects into `product.details.before` zone
- Displays product brand information
- Uses React Query to fetch brand data
- Follows Medusa UI patterns

## Resources

- [Medusa Admin Fundamentals](https://docs.medusajs.com/learn/fundamentals/admin)
- [Admin Widgets Documentation](https://docs.medusajs.com/learn/fundamentals/admin/widgets)
- [Admin Extension SDK Reference](https://docs.medusajs.com/resources/references-overview)

## Key Takeaways

✅ **You CAN**: Create new widgets and inject them into predefined zones  
❌ **You CANNOT**: Modify existing widgets directly  
✅ **You CAN**: Access page data through props in detail page widgets  
✅ **You CAN**: Make API calls using the admin SDK  
✅ **You CAN**: Use Medusa UI components for consistent styling  

