/* Firebase connection and helpers extracted from the original index.html.
   Keep the existing Firebase project configuration and database paths unchanged. */
(function () {
  window.firebaseReady = (async function () {

        // ========================================================
        // FIREBASE CONFIG — এখানে আপনার Firebase প্রজেক্টের তথ্য দিন
        // ========================================================
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js");
        const { getDatabase, ref, set, get, update, child, onValue, off, goOnline, onDisconnect, runTransaction } = await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js");
const firebaseConfig = {
            apiKey: "AIzaSyAbqbUr2Issv8yRnrZSJogI6ZzCAeKhmYw",
            authDomain: "master-c5e9f.firebaseapp.com",
            databaseURL: "https://master-c5e9f-default-rtdb.asia-southeast1.firebasedatabase.app",
            projectId: "master-c5e9f",
            storageBucket: "master-c5e9f.firebasestorage.app",
            messagingSenderId: "849600028884",
            appId: "1:849600028884:web:bb00522ce50cd740a79b41",
            measurementId: "G-Q3MKBT3L6L"
        };

        const app = initializeApp(firebaseConfig);
        const db = getDatabase(app);

        // ========================================================
        // Firebase Auth Helper Functions — window এ এক্সপোজ করা
        // ========================================================

        // UID তৈরি করার ফাংশন
        function generateUID() {
            // Style: SB + 7 random digits, e.g. SB7586766
            var n = Math.floor(1000000 + Math.random() * 9000000);
            return 'SB' + n;
        }

        // পাসওয়ার্ড হ্যাশ (সিম্পল, production এ bcrypt ব্যবহার করুন)
        async function hashPass(pass) {
            const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pass + 'ck111_salt'));
            return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
        }

        // ফোন থেকে safe key তৈরি (Firebase key এ . থাকতে পারে না)
        function phoneToKey(phone) {
            return 'ph_' + phone.replace(/\D/g, '');
        }

        // ===== REGISTER =====
        window.firebaseRegister = async function(phone, pass) {
            const phoneKey = phoneToKey(phone);
            const usersRef = ref(db, 'users_phone/' + phoneKey);
            const snap = await get(usersRef);
            if (snap.exists()) {
                return { success: false, message: 'এই মোবাইল নম্বর দিয়ে আগেই একাউন্ট আছে!' };
            }
            const uid = generateUID();
            const hashed = await hashPass(pass);
            const userData = {
                uid: uid,
                phone: phone,
                pass: hashed,
                balance: 0,
                created_at: new Date().toISOString(),
                last_login: new Date().toISOString()
            };
            await set(ref(db, 'users/' + uid), userData);
            await set(ref(db, 'users_phone/' + phoneKey), { uid: uid });
            return { success: true, uid: uid };
        };

        // ===== LOGIN =====
        window.firebaseLogin = async function(phone, pass) {
            const phoneKey = phoneToKey(phone);
            const phoneRef = ref(db, 'users_phone/' + phoneKey);
            const phoneSnap = await get(phoneRef);
            if (!phoneSnap.exists()) {
                return { success: false, message: 'মোবাইল নম্বর বা পাসওয়ার্ড ভুল!' };
            }
            const uid = phoneSnap.val().uid;
            const userSnap = await get(ref(db, 'users/' + uid));
            if (!userSnap.exists()) {
                return { success: false, message: 'একাউন্ট পাওয়া যায়নি!' };
            }
            const user = userSnap.val();
            if (user.banned) {
                return { success: false, message: 'আপনার একাউন্টটি ব্লক করা হয়েছে। সহায়তার জন্য সাপোর্টে যোগাযোগ করুন।' };
            }
            const hashed = await hashPass(pass);
            if (user.pass !== hashed) {
                return { success: false, message: 'মোবাইল নম্বর বা পাসওয়ার্ড ভুল!' };
            }
            await update(ref(db, 'users/' + uid), { last_login: new Date().toISOString() });
            return { success: true, uid: uid };
        };

        // ===== GOOGLE AUTH =====
        window.firebaseGoogleAuth = async function(email, name) {
            const emailKey = 'gm_' + email.replace(/[@.]/g, '_');
            const emailRef = ref(db, 'users_email/' + emailKey);
            const emailSnap = await get(emailRef);
            let uid, isNew = false;
            if (emailSnap.exists()) {
                uid = emailSnap.val().uid;
                const bSnap = await get(ref(db, 'users/' + uid));
                if (bSnap.exists() && bSnap.val().banned) {
                    return { success: false, message: 'আপনার একাউন্টটি ব্লক করা হয়েছে। সহায়তার জন্য সাপোর্টে যোগাযোগ করুন।' };
                }
                await update(ref(db, 'users/' + uid), { last_login: new Date().toISOString() });
            } else {
                uid = generateUID();
                isNew = true;
                const userData = {
                    uid: uid,
                    email: email,
                    name: name,
                    balance: 0,
                    created_at: new Date().toISOString(),
                    last_login: new Date().toISOString()
                };
                await set(ref(db, 'users/' + uid), userData);
                await set(ref(db, 'users_email/' + emailKey), { uid: uid });
            }
            return { success: true, uid: uid, new: isNew };
        };

        // ===== INIT (balance, settings) =====
        window.firebaseInit = async function(uid) {
            const snap = await get(ref(db, 'users/' + uid));
            if (!snap.exists()) return { balance: 0 };
            const user = snap.val();
            const bal = Number(user.balance) || 0;
            return { balance: bal, last_known_balance: bal, balance_valid: true, banned: !!user.banned, status: user.status || 'ACTIVE' };
        };

        // ===== BALANCE =====
        window.firebaseGetBalance = async function(uid) {
            const snap = await get(ref(db, 'users/' + uid + '/balance'));
            const val = snap.exists() ? (Number(snap.val()) || 0) : 0;
            return { balance: val, last_known_balance: val, balance_valid: true };
        };

        // ===== ATOMIC BALANCE ADJUST (গেম ব্রিজের জন্য) =====
        // delta ধনাত্মক = যোগ (win), ঋণাত্মক = বিয়োগ (bet)
        window.firebaseAdjustBalance = async function(uid, delta) {
            const d = Number(delta);
            if (!uid || !Number.isFinite(d)) return { success: false, message: 'invalid' };
            const balRef = ref(db, 'users/' + uid + '/balance');

            // ধাপ ১: আগে সার্ভার থেকে বর্তমান ব্যালেন্স পড়ি।
            // এতে লোকাল ক্যাশ গরম হয়, ফলে নিচের transaction-এর প্রথম রানে
            // cur === null আসে না (এটাই বেট আটকে যাওয়ার আসল কারণ ছিল)।
            let known = 0;
            let userData = {};
            try {
                const [userSnap, snap0] = await Promise.all([
                    get(ref(db, 'users/' + uid)),
                    get(balRef)
                ]);
                userData = userSnap.exists() ? (userSnap.val() || {}) : {};
                if (userData.banned || ['BAN','BANNED','BLOCK','BLOCKED','SUSPEND','SUSPENDED','DISABLED','INACTIVE'].includes(String(userData.status || '').toUpperCase())) {
                    return { success: false, message: 'banned', balance: Number(userData.balance) || 0 };
                }
                known = snap0.exists() ? (Number(snap0.val()) || 0) : 0;
            } catch (e) {
                return { success: false, message: 'read_failed' };
            }

            if (d < 0 && known + d < 0) {
                return { success: false, message: 'insufficient', balance: known };
            }

            // ধাপ ২: atomic আপডেট
            let rejected = false;
            let res;
            try {
                res = await runTransaction(balRef, function(cur) {
                    // cur === null হতে পারে যদি ক্যাশ এখনো না আসে — তখন known ব্যবহার করি
                    const now = (cur === null || cur === undefined) ? known : (Number(cur) || 0);
                    const next = now + d;
                    if (next < 0) { rejected = true; return; } // abort — টাকা কম
                    const limit = Number(userData.maxBalanceLimit);
                    if (d > 0 && Number.isFinite(limit) && limit > 0 && next > limit) {
                        rejected = true;
                        return; // নির্ধারিত সীমা ছাড়ালে ব্যালেন্স ক্রেডিট হবে না
                    }
                    return Number(next.toFixed(2));
                });
            } catch (e) {
                // সাধারণত Firebase Rules-এ write permission না থাকলে এখানে আসে
                return { success: false, message: 'write_denied', balance: known };
            }

            if (rejected) {
                const snap = await get(balRef);
                const latest = snap.exists() ? (Number(snap.val()) || 0) : 0;
                const limit = Number(userData.maxBalanceLimit);
                if (d > 0 && Number.isFinite(limit) && limit > 0 && latest + d > limit) {
                    try {
                        await update(ref(db, 'users/' + uid), {
                            banned: true,
                            banMessage: 'আপনার অ্যাকাউন্ট নির্ধারিত ব্যালেন্স সীমা অতিক্রম করার কারণে সাময়িকভাবে ব্লক করা হয়েছে। সাপোর্টে যোগাযোগ করুন।',
                            autoBannedAt: new Date().toISOString(),
                            autoBanReason: 'max_balance_limit_exceeded'
                        });
                    } catch (banErr) {}
                    return { success: false, message: 'limit_exceeded', balance: latest, limit };
                }
                return { success: false, message: 'insufficient', balance: latest };
            }
            if (!res || !res.committed) {
                return { success: false, message: 'not_committed', balance: known };
            }
            return { success: true, balance: Number(res.snapshot.val()) || 0 };
        };

        // ===== CHANGE PASSWORD =====
        window.firebaseChangePassword = async function(uid, oldPass, newPass) {
            const snap = await get(ref(db, 'users/' + uid));
            if (!snap.exists()) return { success: false, message: 'একাউন্ট পাওয়া যায়নি!' };
            const user = snap.val();
            const oldHashed = await hashPass(oldPass);
            if (user.pass !== oldHashed) return { success: false, message: 'পুরনো পাসওয়ার্ড ভুল!' };
            const newHashed = await hashPass(newPass);
            await update(ref(db, 'users/' + uid), { pass: newHashed });
            return { success: true };
        };

        // ===== AUTOMATIC PROFILE PHOTO (Firebase Realtime Database) =====
        // A self-contained SVG avatar avoids broken third-party image URLs.
        window.firebaseEnsureProfilePhoto = async function(uid) {
            if (!uid) return { success: false, photoURL: '' };
            const userRef = ref(db, 'users/' + uid);
            const snap = await get(userRef);
            if (!snap.exists()) return { success: false, photoURL: '' };
            const user = snap.val() || {};
            let photoURL = String(user.profilePhoto || user.photoURL || '').trim();
            if (!photoURL) {
                const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#16c7e8"/><stop offset=".55" stop-color="#4169e1"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="160" height="160" rx="80" fill="url(#g)"/><circle cx="80" cy="58" r="29" fill="#fff"/><path d="M25 145c4-32 25-49 55-49s51 17 55 49" fill="#fff"/></svg>';
                photoURL = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
                await update(userRef, { profilePhoto: photoURL, photoURL: photoURL });
            } else if (!user.profilePhoto || !user.photoURL) {
                await update(userRef, { profilePhoto: photoURL, photoURL: photoURL });
            }
            return { success: true, photoURL: photoURL };
        };

        console.log('[Firebase] Realtime Database সংযুক্ত হয়েছে ✓');
    
    return true;
  })().catch(function (error) {
    console.error('[Firebase] Initialization failed:', error);
    window.firebaseInitError = error;
    return false;
  });
})();
