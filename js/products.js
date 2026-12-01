// PRODUCT DATA
// To show a real photo for a product, put the picture in the images/ folder
// and add an image field, for example:
//   { name: "Bags & Accessories", category: "Bags", price: 15000, icon: "👜", image: "images/bag-1.jpg" }
// Without an image, the emoji placeholder is shown.
const products = [
  { id:"fashion-fabrics", name:"Fashion & Fabrics", description:"Explore fabric and fashion selections. Availability and final price are confirmed before payment.", category:"Fashion", price:null, previousPrice:null, icon:"👗", stock:0, published:true, featured:true, bestSeller:false, newArrival:true, soldOut:false, createdAt:"2026-01-11" },
  { id:"ready-to-wear", name:"Ready-to-Wear", description:"Ready-to-wear styles for everyday occasions.", category:"Ready-to-Wear", price:null, previousPrice:null, icon:"✨", stock:0, published:true, featured:true, bestSeller:false, newArrival:true, soldOut:false, createdAt:"2026-01-12" },
  { id:"bags-accessories", name:"Bags & Accessories", description:"Bags and finishing touches for work, events and everyday use.", category:"Bags", price:null, previousPrice:null, icon:"👜", stock:0, published:true, featured:true, bestSeller:true, newArrival:false, soldOut:false, createdAt:"2026-01-13" },
  { id:"shoes-footwear", name:"Shoes & Footwear", description:"Comfortable and stylish footwear selections.", category:"Shoes", price:null, previousPrice:null, icon:"👟", stock:0, published:true, featured:true, bestSeller:true, newArrival:false, soldOut:false, createdAt:"2026-01-14" },
  { id:"beauty-wellness", name:"Beauty & Wellness", description:"Beauty and personal-care products selected for everyday routines.", category:"Beauty", price:null, previousPrice:null, icon:"💄", stock:0, published:true, featured:true, bestSeller:false, newArrival:true, soldOut:false, createdAt:"2026-01-15" },
  { id:"wines-beverages", name:"Wines & Beverages", description:"Beverage selections for eligible adult customers, subject to local laws.", category:"Wines", price:null, previousPrice:null, icon:"🍷", stock:0, published:true, featured:false, bestSeller:false, newArrival:false, soldOut:false, createdAt:"2026-01-16" },
  { id:"home-living", name:"Home & Living", description:"Practical and decorative essentials for comfortable living.", category:"Home", price:null, previousPrice:null, icon:"🛏️", stock:0, published:true, featured:true, bestSeller:false, newArrival:false, soldOut:false, createdAt:"2026-01-17" },
  { id:"kitchen", name:"Kitchen", description:"Helpful kitchen tools and essentials.", category:"Kitchen", price:null, previousPrice:null, icon:"🍳", stock:0, published:true, featured:false, bestSeller:true, newArrival:false, soldOut:false, createdAt:"2026-01-18" },
  { id:"kids", name:"Kids", description:"Useful and playful selections for children.", category:"Kids", price:null, previousPrice:null, icon:"🧸", stock:0, published:true, featured:false, bestSeller:false, newArrival:true, soldOut:false, createdAt:"2026-01-19" },
  { id:"gadgets", name:"Gadgets", description:"Everyday electronics and practical gadgets.", category:"Gadgets", price:null, previousPrice:null, icon:"🎧", stock:0, published:true, featured:true, bestSeller:false, newArrival:true, soldOut:false, createdAt:"2026-01-20" },
  { id:"pastries-treats", name:"Pastries & Treats", description:"Cakes, pastries, snacks and special treats where available.", category:"Pastries", price:null, previousPrice:null, icon:"🧁", stock:0, published:true, featured:false, bestSeller:true, newArrival:true, soldOut:false, createdAt:"2026-01-21" }
];
