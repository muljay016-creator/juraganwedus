// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCd9fz2mXbdD0w5t254WZVHs9Ov-RtgYqg",
  authDomain: "juragan-kambing-8f244.firebaseapp.com",
  projectId: "juragan-kambing-8f244",
  storageBucket: "juragan-kambing-8f244.firebasestorage.app",
  messagingSenderId: "614408990395",
  appId: "1:614408990395:web:3608e7690448ab93d3439e",
  measurementId: "G-EQ0849GN6V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
