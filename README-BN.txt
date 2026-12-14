MC66 Aviator Game - Performance Update

ফাইল: aviator.html

পরিবর্তন:
- গেমের রেন্ডার ক্যাপ ৩০ FPS থেকে সর্বোচ্চ ৬০ FPS করা হয়েছে, যাতে বিমান চলাচল ও ক্যানভাস অ্যানিমেশন আরও স্মুথ হয়।
- প্রতিটি ফ্রেমে একই DOM element বারবার খোঁজার বদলে বিমান ও লোডার ইমেজ element একবার ক্যাশ করা হয়েছে।
- রাউন্ডের সময়, multiplier হিসাব, crash logic, bet/balance integration, sound, animation design, layout, CSS blur/backdrop blur এবং visual effects অপরিবর্তিত রাখা হয়েছে।

গুরুত্বপূর্ণ:
- শুধু aviator.html ফাইলটি আপনার সাইটের পুরোনো aviator.html দিয়ে প্রতিস্থাপন করুন।
- অন্য ফাইল পরিবর্তন করার প্রয়োজন নেই।
- HTML-এর inline JavaScript syntax check পাস করেছে। বাস্তব ডিভাইসে live gameplay পরীক্ষা করা হয়নি।
