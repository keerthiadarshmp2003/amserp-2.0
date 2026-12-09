import Dashboard from "@/components/Dashboard/Dashboard";
import withAuth from "@/components/auth/withAuth";
import React from "react";
import "tailwindcss/tailwind.css";

function Home() {
  return <Dashboard />;
}

export default withAuth(Home, true);
