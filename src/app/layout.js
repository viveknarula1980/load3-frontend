import './globals.css'
import { Inter } from 'next/font/google'
import AuthProvider from './contexts/AuthContext'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
})
export const metadata = {
  title: "Load Tracking",
  description: "Track driver movement live",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Google Maps API with Places library */}
        <script
          src={`https://maps.googleapis.com/maps/api/js?key=AIzaSyCnMo9hEXw5QQTNAkXCxEan0QUT1oXNL00&libraries=places`}
          async
          defer
        ></script>
        {/* Firebase SDK */}
        <script type="module" src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
        <script type="module" src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script>
      </head>
      <body className="bg-gray-100">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
