import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";


import LandingPage from "./Component/LandingPage";
import HomePage from "./Component/HomePage";
import Passport from "./Component/Passport";
import NationalID from "./Component/NationalID";
import DeathCertificate from "./Component/DeathCertificate";
import BirthCertificateForm from "./Component/BirthCertificateForm";
import Login from "./Component/Login";
import Signup from "./Component/Signup";
import ServiceTable from "./Component/ServiceTable";
import Appjoe from "./Component/Appjoe.jsx"
const routers = createBrowserRouter([
  { path: "/", element: <HomePage /> },
  { path: "/home", element: <LandingPage /> },
  { path: "/passport", element: <Passport /> },
  { path: "/national-id", element: <NationalID /> },
  { path: "/death-certificate", element: <DeathCertificate /> },
  { path: "/birth-certificate", element: <BirthCertificateForm /> },
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  { path: "/service-table", element: <Appjoe /> }
]);


function App() {
  return <RouterProvider router={routers} />;
    
}

export default App;