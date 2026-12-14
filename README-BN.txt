MC66 ওয়েবসাইট + Firebase Admin প্যাকেজ

ফাইলসমূহ:
- index.html: মূল ওয়েবসাইট
- app.js: ওয়েবসাইটের অ্যাপ/লগইন/প্রোফাইল লজিক
- firebase.js: Firebase সংযোগ ও স্বয়ংক্রিয় প্রোফাইল ছবি সংরক্ষণ
- admin-panel.html: আপনার দেওয়া অ্যাডমিন প্যানেল
- dkash_gateway.html, nagad_gateway.html: পেমেন্ট গেটওয়ে
- aviator.html: বিমান গেম

Firebase: master-c5e9f (অ্যাডমিন প্যানেলের একই প্রজেক্ট)।
প্রোফাইল ছবি users/{UID}/profilePhoto এবং users/{UID}/photoURL-এ সংরক্ষিত হবে।

গুরুত্বপূর্ণ: Firebase Realtime Database Rules-এ ওয়েবসাইটের প্রয়োজনীয় read/write অনুমতি থাকতে হবে। এই প্যাকেজে কোড একত্র করা হয়েছে; লাইভ Firebase permission বা পেমেন্ট/গেম flow এই পরিবেশ থেকে যাচাই করা সম্ভব হয়নি।

সমাধান: Aviator গেম এখন app.js থেকে একই ফোল্ডারের ./aviator.html ফাইলটি iframe-এ সরাসরি খুলবে। তাই index.html, app.js এবং aviator.html একই ডিরেক্টরিতে আপলোড করতে হবে।
