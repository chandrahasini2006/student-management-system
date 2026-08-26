// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBoMSw7FGR_Gq2CeRpnwn8Ol1GGQW-Yiks",
  authDomain: "student-management-syste-37f78.firebaseapp.com",
  projectId: "student-management-syste-37f78",
  storageBucket: "student-management-syste-37f78.firebasestorage.app",
  messagingSenderId: "909150913202",
  appId: "1:909150913202:web:2886ee6c1232799787bfab"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export {app};