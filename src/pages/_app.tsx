import Footer from "../Components/Fotter";
import Navbar from "../Components/Navbar";
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { store, persistor } from "../store/store";
import { Provider } from "react-redux";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PersistGate } from 'redux-persist/integration/react';
export default function App({ Component, pageProps }: AppProps) {
  // Firebase auth listener moved to Navbar component to avoid conflicts
  // This prevents automatic logout for email/password users

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <div className="bg-white">
          <ToastContainer/>
          <Navbar />
          <Component {...pageProps} />
          <Footer />
        </div>
      </PersistGate>
    </Provider>
  );
}
