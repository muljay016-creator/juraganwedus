// ISI 2 BAGIAN INI SAJA. Semua isi website lain diatur di Admin > Pengaturan.
const CONFIG = {
  // 1) Firebase Console > Project settings > Your apps > Web app > firebaseConfig
  FIREBASE: {
    apiKey: "AIzaSyDmUcgPpPb9X2swpdEOBc8P0xDCbGxbigc",
    authDomain: "juragan-web.firebaseapp.com",
    projectId: "juragan-web",
    storageBucket: "juragan-web.firebasestorage.app",
    messagingSenderId: "799497931536",
    appId: "1:799497931536:web:3b35dfed856531c730b395"
  },

  // 2) Tempat foto & video.
  //    "cloudinary" = gratis tanpa kartu kredit (disarankan untuk paket Spark)
  //    "firebase"   = Firebase Storage (WAJIB paket Blaze)
  MEDIA: {
    mode: "cloudinary",
    cloudName: "txngopu4",       // dari dashboard Cloudinary
    uploadPreset: "nxxsi3yd"  // preset bertipe Unsigned
  }
};
