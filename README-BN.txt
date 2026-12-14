# GitHub Pages upload package

এই প্যাকেজটি মূল আপলোড করা `index_repaired_working.html` থেকে তৈরি করা হয়েছে। মূল সাইটের HTML/CSS এবং বিদ্যমান অ্যাপ লজিক অক্ষুণ্ণ রেখে Firebase, মূল সাইটের JavaScript এবং Aviator গেম আলাদা ফাইলে রাখা হয়েছে।

## ফাইল
- `index.html` — সাইটের মূল পেজ
- `firebase.js` — Firebase initialization ও helper functions
- `app.js` — মূল সাইটের JavaScript
- `aviator.html` — আলাদা Aviator/বিমান গেম

## GitHub Pages
চারটি ফাইল একই repository-র root folder-এ আপলোড করুন। তারপর repository Settings → Pages থেকে branch/folder নির্বাচন করুন। `index.html` হবে সাইটের entry page।

## গুরুত্বপূর্ণ
- ফাইলগুলো একই folder-এ রাখুন; নাম পরিবর্তন করবেন না।
- Firebase project configuration ও database paths আগের ফাইল থেকে রাখা হয়েছে।
- GitHub Pages-এ Firebase module imports চালাতে HTTPS origin ব্যবহার করুন।
- এই প্যাকেজে Firebase security rules পরিবর্তন করা হয়নি। Firebase Console-এ সঠিক Rules ও authentication/security ব্যবস্থা আলাদাভাবে নিশ্চিত করুন।
