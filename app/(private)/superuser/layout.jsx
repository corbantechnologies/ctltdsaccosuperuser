"use client";
import SuperuserNavbar, { SidebarProvider } from "@/components/superuser/Navbar";
import React from "react";

function SuperuserLayout({ children }) {
  return (
    <SidebarProvider>
      <div className="superuser-theme min-h-screen bg-background">
        <SuperuserNavbar>{children}</SuperuserNavbar>
      </div>
    </SidebarProvider>
  );
}

export default SuperuserLayout;
