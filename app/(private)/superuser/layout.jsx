"use client";
import SuperuserNavbar, { SidebarProvider } from "@/components/superuser/Navbar";
import React from "react";
import IdleSignOut from "@/components/general/IdleSignOut";

function SuperuserLayout({ children }) {
  return (
    <SidebarProvider>
      <div className="superuser-theme min-h-screen bg-background">
        <SuperuserNavbar>{children}</SuperuserNavbar>
        <IdleSignOut />
      </div>
    </SidebarProvider>
  );
}

export default SuperuserLayout;
