import localFont from "next/font/local";

const hanken = localFont({ src: "./fonts/hanken-grotesk.woff2", weight: "100 900", variable: "--font-hanken", display: "swap" });
const schibsted = localFont({ src: "./fonts/schibsted-grotesk.woff2", weight: "400 900", variable: "--font-schibsted", display: "swap" });
const jetbrains = localFont({ src: "./fonts/jetbrains-mono.woff2", weight: "100 800", variable: "--font-jetbrains", display: "swap" });

export const fontVariables = [hanken, schibsted, jetbrains].map(({ variable }) => variable).join(" ");
