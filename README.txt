KARTHIK GLASS & UPVC WINDOW — HOSTING & UPDATE GUIDE (HINGLISH)
===============================================================

FILES IN THIS FOLDER:
- index.html    -> Website ka main page
- style.css     -> Design aur mobile responsive layout
- products.js   -> Saare 24 products ka data (YAHI FILE EDIT KARNI HAI)
- script.js     -> Search, category filter, popup modal aur WhatsApp buy logic
- images/       -> Saari product photos, hero photo aur shop logo

1. NETLIFY DROP PE LIVE KAISE KAREIN (FREE):
   a) https://app.netlify.com pe apna free account login karo.
   b) "Sites" -> "Add new site" -> "Deploy manually" kholo.
   c) Is pure unzipped folder (jiske bahar seedha index.html dikh raha ho) ko
      drag-and-drop kar do.
   d) 15 second me live HTTPS link mil jayega. Site Configuration -> Change site name
      se apna URL (e.g. karthikglassupvc.netlify.app) set kar lo.

2. PRODUCT DETAILS / PRICE UPDATE KAISE KAREIN:
   a) products.js ko Notepad ya VS Code me kholo.
   b) Har product me "Update Pending" likha hai (price, material, thickness, finish,
      dimensions, description) — wahan apni asli details likh kar save kar do.
   c) Naya product add karne ke liye koi bhi { ... } block copy-paste karo aur
      images/ folder me nayi photo daal kar image path set kar do.
   d) Updated folder ko Netlify ke "Deploys" tab me dobara drag-and-drop kar do.
      URL same rahega aur site 10 second me update ho jayegi.
