const firebaseConfig = {
  apiKey: "AIzaSyCd9fz2mXbdD0w5t254WZVHs9Ov-RtgYqg",
  authDomain: "juragan-kambing-8f244.firebaseapp.com",
  projectId: "juragan-kambing-8f244",
  storageBucket: "juragan-kambing-8f244.firebasestorage.app",
  messagingSenderId: "614408990395",
  appId: "1:614408990395:web:3608e7690448ab93d3439e",
  measurementId: "G-EQ0849GN6V"
};

// Inisialisasi jika SDK compat sudah dimuat
if (typeof firebase !== "undefined") {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  window.db = firebase.firestore();
  window.auth = firebase.auth();
  window.storage = firebase.storage();
}
