# Endpoints للمزادات والمناقصات - المستخدم

## نظرة عامة

تم إضافة endpoints جديدة للحصول على:
1. جميع المزايدات التي قدمها المستخدم في المزادات مع تفاصيل كاملة عن المزاد
2. جميع العروض التي قدمها المستخدم في المناقصات مع تفاصيل كاملة عن المناقصة
3. جميع المزادات التي أنشأها المستخدم (موجود بالفعل)
4. جميع المناقصات التي أنشأها المستخدم (موجود بالفعل)

---

## 1. الحصول على جميع المزايدات للمستخدم

### Endpoint
```
GET /api/auctions/bids/by-user/{userId}
```

### الوصف
يعيد جميع المزايدات التي قدمها المستخدم مع تفاصيل كاملة عن كل مزاد.

### Parameters
- `userId` (path parameter): معرف المستخدم

### Response
```json
{
  "succeeded": true,
  "message": "تم جلب جميع المزايدات بنجاح",
  "data": [
    {
      "bidId": 123,
      "auctionId": 456,
      "bidderUserId": 789,
      "bidAmount": 5000.00,
      "currentPrice": 5500.00,
      "createdAt": "2025-01-20T10:30:00Z",
      "auctionTitle": "مزاد على 100 كيلو طماطم",
      "auctionDescription": "طماطم طازجة من المزرعة",
      "auctionStatus": "open",
      "auctionStartTime": "2025-01-20T08:00:00Z",
      "auctionEndTime": "2025-01-20T18:00:00Z",
      "auctionStartingPrice": 4000.00,
      "auctionMinIncrement": 100.00,
      "auctionCurrentPrice": 5500.00,
      "auctionWinnerUserId": null,
      "productId": 10,
      "productNameAr": "طماطم",
      "productNameEn": "Tomato",
      "productImageUrl": "https://example.com/tomato.jpg",
      "cropId": 20,
      "cropName": "طماطم صيفية",
      "cropQuantity": 100.00,
      "cropUnit": "kg",
      "sellerUserId": 111,
      "sellerName": "أحمد المزارع",
      "auctionImages": [
        "https://example.com/auction1.jpg",
        "https://example.com/auction2.jpg"
      ]
    }
  ]
}
```

### مثال الاستخدام
```bash
curl -X GET "https://api.souqalhal.com/api/auctions/bids/by-user/789"
```

---

## 2. الحصول على جميع العروض للمستخدم

### Endpoint
```
GET /api/tenders/offers/by-user/{userId}
```

### الوصف
يعيد جميع العروض التي قدمها المستخدم في المناقصات مع تفاصيل كاملة عن كل مناقصة.

### Parameters
- `userId` (path parameter): معرف المستخدم

### Response
```json
{
  "succeeded": true,
  "message": "تم جلب جميع العروض بنجاح",
  "data": [
    {
      "offerId": 123,
      "tenderId": 456,
      "supplierUserId": 789,
      "offeredPrice": 4500.00,
      "quantityOffered": 100.00,
      "status": "active",
      "createdAt": "2025-01-20T10:30:00Z",
      "updatedAt": null,
      "deliveryDate": null,
      "notes": "يمكن التوصيل خلال 3 أيام",
      "conversationId": 1001,
      "tenderTitle": "مناقصة لشراء 100 كيلو طماطم",
      "tenderDescription": "نحتاج طماطم طازجة",
      "tenderStatus": "open",
      "tenderStartTime": "2025-01-20T08:00:00Z",
      "tenderEndTime": "2025-01-25T18:00:00Z",
      "tenderDeliveryFrom": "2025-01-26T00:00:00Z",
      "tenderDeliveryTo": "2025-01-28T23:59:59Z",
      "tenderDeliveryLocation": "دمشق",
      "tenderQuantity": 100.00,
      "tenderUnit": "kg",
      "tenderMaxBudget": 5000.00,
      "tenderCropName": "طماطم",
      "productId": 10,
      "productNameAr": "طماطم",
      "productNameEn": "Tomato",
      "productImageUrl": "https://example.com/tomato.jpg",
      "createdByUserId": 111,
      "createdByName": "محمد المشتري",
      "isAwarded": false,
      "tenderImages": [
        "https://example.com/tender1.jpg",
        "https://example.com/tender2.jpg"
      ]
    }
  ]
}
```

### مثال الاستخدام
```bash
curl -X GET "https://api.souqalhal.com/api/tenders/offers/by-user/789"
```

---

## 3. الحصول على جميع المزادات التي أنشأها المستخدم

### Endpoint
```
GET /api/auctions/by-user/{userId}
```

### الوصف
يعيد جميع المزادات التي أنشأها المستخدم.

### Parameters
- `userId` (path parameter): معرف المستخدم

### Response
```json
{
  "succeeded": true,
  "data": [
    {
      "auctionId": 456,
      "auctionTitle": "مزاد على 100 كيلو طماطم",
      "auctionDescription": "طماطم طازجة من المزرعة",
      "status": "open",
      "startTime": "2025-01-20T08:00:00Z",
      "endTime": "2025-01-20T18:00:00Z",
      "startingPrice": 4000.00,
      "minIncrement": 100.00,
      "currentPrice": 5500.00,
      "cropId": 20,
      "sellerUserId": 111,
      "maxPrice": 6000.00,
      "productMainImage": "https://example.com/tomato.jpg",
      "productCardColor": "#FF5733",
      "images": [
        "https://example.com/auction1.jpg",
        "https://example.com/auction2.jpg"
      ]
    }
  ]
}
```

### مثال الاستخدام
```bash
curl -X GET "https://api.souqalhal.com/api/auctions/by-user/111"
```

---

## 4. الحصول على جميع المناقصات التي أنشأها المستخدم

### Endpoint
```
GET /api/tenders/userId/{userId}
```

### الوصف
يعيد جميع المناقصات التي أنشأها المستخدم.

### Parameters
- `userId` (path parameter): معرف المستخدم

### Response
```json
{
  "succeeded": true,
  "data": [
    {
      "tenderId": 456,
      "title": "مناقصة لشراء 100 كيلو طماطم",
      "cropName": "طماطم",
      "quantity": 100.00,
      "unit": "kg",
      "startTime": "2025-01-20T08:00:00Z",
      "endTime": "2025-01-25T18:00:00Z",
      "status": "open",
      "maxBudget": 5000.00,
      "deliveryLocation": "دمشق",
      "awardedOfferId": null,
      "awardedOfferIds": [],
      "chatConversationIds": [],
      "productMainImage": "https://example.com/tomato.jpg",
      "productCardColor": "#FF5733",
      "images": [
        "https://example.com/tender1.jpg",
        "https://example.com/tender2.jpg"
      ]
    }
  ]
}
```

### مثال الاستخدام
```bash
curl -X GET "https://api.souqalhal.com/api/tenders/userId/111"
```

---

## ملخص الـ DTOs الجديدة

### BidWithAuctionDetailsDto
يحتوي على:
- معلومات المزايدة (BidId, AuctionId, BidderUserId, BidAmount, CurrentPrice, CreatedAt)
- معلومات المزاد الكاملة (Title, Description, Status, Times, Prices, Product, Crop, Seller, Images)

### OfferWithTenderDetailsDto
يحتوي على:
- معلومات العرض (OfferId, TenderId, SupplierUserId, OfferedPrice, QuantityOffered, Status, CreatedAt, UpdatedAt, DeliveryDate, Notes, ConversationId)
- معلومات المناقصة الكاملة (Title, Description, Status, Times, Delivery, Quantity, Budget, Product, Creator, Images, IsAwarded)

---

## ملاحظات

1. جميع الـ endpoints تعيد البيانات مرتبة حسب تاريخ الإنشاء (الأحدث أولاً)
2. الـ endpoints تعيد تفاصيل كاملة عن المزاد/المناقصة بما في ذلك:
   - معلومات المنتج
   - معلومات المحصول
   - الصور
   - معلومات البائع/المشتري
   - حالة المزاد/المناقصة
3. في حالة المزايدات، يتم حساب السعر الحالي بناءً على أعلى مزايدة
4. في حالة العروض، يتم تحديد ما إذا كان العرض قد تم قبوله (IsAwarded)

---

## أمثلة الاستخدام الكاملة

### الحصول على جميع نشاطات المستخدم في المزادات والمناقصات

```javascript
// الحصول على المزادات التي أنشأها المستخدم
const myAuctions = await fetch('/api/auctions/by-user/111');

// الحصول على المزايدات التي قدمها المستخدم
const myBids = await fetch('/api/auctions/bids/by-user/111');

// الحصول على المناقصات التي أنشأها المستخدم
const myTenders = await fetch('/api/tenders/userId/111');

// الحصول على العروض التي قدمها المستخدم
const myOffers = await fetch('/api/tenders/offers/by-user/111');
```

---

**تاريخ الإنشاء:** 23 يناير 2025  
**آخر تحديث:** 23 يناير 2025
