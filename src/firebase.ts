
import { getApp, getApps, initializeApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import { getFirestore } from "firebase/firestore";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyCa6fm17aZlyc9x32wjgtBHlTI2-5K6Wko",
  authDomain: "madarek-ed904.firebaseapp.com",
  projectId: "madarek-ed904",
  storageBucket: "madarek-ed904.firebasestorage.app",
  messagingSenderId: "767414282761",
  appId: "1:767414282761:web:244423d926e7c57e1926d8",
  measurementId: "G-YPFGY4H6XY"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const { getAuth, initializeAuth } = FirebaseAuth;

const { getReactNativePersistence } = FirebaseAuth as
  typeof FirebaseAuth & {
    getReactNativePersistence: (
      storage: typeof AsyncStorage
    ) => FirebaseAuth.Persistence;
  };

function setupAuth() {
  if (Platform.OS === "web") {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
  } catch (error: any) {
    if (error.code === "auth/already-initialized") {
      return getAuth(app);
    }

    throw error;
  }
}

export const auth = setupAuth();
export const db = getFirestore(app);
