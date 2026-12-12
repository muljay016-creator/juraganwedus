// ISI 2 BAGIAN INI SAJA. Semua isi website lain diatur di Admin > Pengaturan.
const CONFIG={
  // 1) Firebase Console > Project settings > Your apps > Web app > firebaseConfig
  FIREBASE:{
    apiKey:"ISI_API_KEY",
    authDomain:"ISI_PROJECT.firebaseapp.com",
    projectId:"ISI_PROJECT_ID",
    storageBucket:"ISI_PROJECT.firebasestorage.app",
    messagingSenderId:"ISI",
    appId:"ISI_APP_ID"
  },
  // 2) Tempat foto & video.
  //    "cloudinary" = gratis tanpa kartu kredit (disarankan untuk paket Spark)
  //    "firebase"   = Firebase Storage (WAJIB paket Blaze)
  MEDIA:{
    mode:"cloudinary",
    cloudName:"ISI_CLOUD_NAME",       // dari dashboard Cloudinary
    uploadPreset:"ISI_UPLOAD_PRESET"  // preset bertipe Unsigned
  }
};
