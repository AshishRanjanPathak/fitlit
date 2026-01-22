import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {

  apiKey: "AIzaSyBFXZ3YkmZp95Rtgyao_uRdFyUnlIQzcjg",
  authDomain: "fitlit-20aee.firebaseapp.com",
  projectId: "fitlit-20aee",
  storageBucket: "fitlit-20aee.firebasestorage.app",
  messagingSenderId: "1026148932955",
  appId: "1:1026148932955:web:7ecb5a4cb9f767710ace7e",
  databaseURL: "https://fitlit-20aee-default-rtdb.asia-southeast1.firebasedatabase.app"

};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export { auth, database };
