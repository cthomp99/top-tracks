"use client";
import { signIn } from "next-auth/react";
import Image from "next/image";

export default function SignInButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("spotify", { callbackUrl: "/top", redirect: true })}
      className="signin-btn"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(90deg, #1db954 60%, #191414 100%)",
        color: "#fff",
        fontWeight: 600,
        padding: "1rem 2rem",
        borderRadius: 50,
        fontSize: "1.1rem",
        gap: ".75rem",
        boxShadow: "0 4px 20px rgba(30,185,84,0.15)",
      }}
    >
      Find My Top Songs
    </button>
  );
}


