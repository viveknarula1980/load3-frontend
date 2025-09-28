import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyBZO-EJI3MXOStr32GJBuWm2BXM62soc4Y",
  authDomain: "loadbase-5fc06.firebaseapp.com",
  databaseURL: "https://loadbase-5fc06-default-rtdb.firebaseio.com/",
  projectId: "loadbase-5fc06",
  storageBucket: "loadbase-5fc06.appspot.com",
  messagingSenderId: "691302660380",
  appId: "1:691302660380:web:1a2b3c4d5e6f7g8h9i0j"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
