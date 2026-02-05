{
  "name": "Seller",
  "type": "object",
  "properties": {
    "business_name": {
      "type": "string",
      "description": "Business or store name"
    },
    "business_type": {
      "type": "string",
      "enum": [
        "restaurant",
        "grocery_store",
        "bakery",
        "supermarket",
        "brand",
        "individual",
        "cafe",
        "farm",
        "other"
      ],
      "description": "Type of business"
    },
    "description": {
      "type": "string",
      "description": "About the business"
    },
    "logo_url": {
      "type": "string",
      "description": "Business logo"
    },
    "address": {
      "type": "string",
      "description": "Business address"
    },
    "city": {
      "type": "string"
    },
    "phone": {
      "type": "string"
    },
    "email": {
      "type": "string"
    },
    "rating": {
      "type": "number",
      "description": "Average rating"
    },
    "total_sales": {
      "type": "number",
      "default": 0
    },
    "verified": {
      "type": "boolean",
      "default": false
    },
    "user_email": {
      "type": "string",
      "description": "Owner's user email"
    }
  },
  "required": [
    "business_name",
    "business_type",
    "city"
  ]
}