// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAYC6QRadHYCF-mzRIvX1nueZZRT6OBtMw",
  authDomain: "my-internshala-clone.firebaseapp.com",
  projectId: "my-internshala-clone",
  storageBucket: "my-internshala-clone.firebasestorage.app",
  messagingSenderId: "390550598443",
  appId: "1:390550598443:web:e100b9e8d74978b3f8cb6e",
  measurementId: "G-CL6Z282XWC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase auth completely disabled to prevent interference with email/password login
const auth = null;
const provider = null;

export { auth, provider };
