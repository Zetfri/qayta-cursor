{
  "name": "Product",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Product name"
    },
    "description": {
      "type": "string",
      "description": "Product description"
    },
    "category": {
      "type": "string",
      "enum": [
        "food",
        "beverages",
        "bakery",
        "dairy",
        "meat",
        "produce",
        "pantry",
        "cosmetics",
        "clothing",
        "electronics",
        "home",
        "other"
      ],
      "description": "Product category"
    },
    "original_price": {
      "type": "number",
      "description": "Original retail price"
    },
    "discounted_price": {
      "type": "number",
      "description": "Reduced price"
    },
    "discount_reason": {
      "type": "string",
      "enum": [
        "expiring_soon",
        "damaged_packaging",
        "overstock",
        "outdated_collection",
        "seasonal",
        "other"
      ],
      "description": "Reason for discount"
    },
    "expiration_date": {
      "type": "string",
      "format": "date",
      "description": "Expiration or best-by date"
    },
    "quantity_available": {
      "type": "number",
      "description": "Units available"
    },
    "image_url": {
      "type": "string",
      "description": "Product image"
    },
    "seller_id": {
      "type": "string",
      "description": "Reference to seller"
    },
    "seller_name": {
      "type": "string",
      "description": "Seller business name"
    },
    "location": {
      "type": "string",
      "description": "Pickup/delivery location"
    },
    "status": {
      "type": "string",
      "enum": [
        "active",
        "sold_out",
        "expired",
        "draft"
      ],
      "default": "active"
    },
    "pickup_available": {
      "type": "boolean",
      "default": true
    },
    "delivery_available": {
      "type": "boolean",
      "default": false
    }
  },
  "required": [
    "title",
    "category",
    "original_price",
    "discounted_price",
    "discount_reason",
    "quantity_available",
    "seller_name"
  ]
}