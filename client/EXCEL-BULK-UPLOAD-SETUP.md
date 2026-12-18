# Excel bulk product upload with multiple image URLs

## Excel image format

Use the `images` column. Excel cells hold text, so put multiple public image URLs in one cell separated by a pipe (`|`). The Angular uploader converts this value into a JavaScript `string[]` before sending it to the API.

Example cell:

```text
https://cdn.example.com/item-front.jpg | https://cdn.example.com/item-side.jpg | https://cdn.example.com/item-back.jpg
```

The first URL is also sent as the legacy `image` field for compatibility with existing product cards and older API responses.

## Admin usage

1. Sign in to Admin and open Products.
2. Enable Excel bulk upload using the checkbox.
3. Download the sample template or use `affiliate-products-template.xlsx`.
4. Fill the `Products` worksheet. Keep header names unchanged.
5. Category values must exactly match an existing category name.
6. Put one or more image URLs in `images`, separated by `|`.
7. Select the workbook, review validation, then upload.

## Columns

`name`, `brand`, `description`, `category`, `images`, `price`, `salePrice`, `affiliateUrl`, `featured`

Required: `name`, `description`, `category`, `images`, `price`, `affiliateUrl`.

`featured` accepts TRUE/FALSE, YES/NO, or 1/0.

## Backend requirement

The client sends both `images: string[]` and `image: images[0]` (legacy main image). To persist the complete array in MongoDB, the backend Product schema must define an array field, for example:

```js
images: {
  type: [String],
  default: []
}
```

The backend create/update controller must allow `images` in its accepted fields. Keep `image` as a string if existing storefront/backend code still relies on it. When reading older records, the frontend falls back to `image` when `images` is absent.

## Install/build

Run `npm install` in the Angular client directory, then `npm run build`.
