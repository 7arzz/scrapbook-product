const config = {
  title: "My Digital Scrapbook",
  description: "A beautiful interactive 3D digital scrapbook template",
  author: "Your name",
  defaultTheme: "blushAtelier",
  themes: {
    blushAtelier: {
      name: "Blush Atelier",
      swatch: "#8b1e3f",
      primaryColor: "#8b1e3f",
      paperColor: "#fffdf9",
      paperEdge: "#f3dfe5",
      lineColor: "rgba(186, 78, 112, 0.13)",
      marginLine: "rgba(229, 72, 118, 0.24)",
      leatherColor: "#8b1e3f",
      leatherDark: "#570f26",
      leatherTextColor: "#fff2f6",
      accentColor: "#f7c95c", // Warm Champagne Gold on cover
      accentPop: "#e63b6f",   // Vibrant Rose Pink on light UI
      inkColor: "#331824",
      deskBg: "radial-gradient(ellipse at 50% 35%, #fff8fa 0%, #f8e6ec 58%, #efd4dd 100%)",
      accentGlow: "rgba(255, 168, 194, 0.35)",
      ribbonColor: "#e63b6f",
      tapeColor: "rgba(247, 198, 112, 0.68)",
    },
    strawberryMint: {
      name: "Berry & Mint",
      swatch: "#a82854",
      primaryColor: "#a82854",
      paperColor: "#fffdfa",
      paperEdge: "#f4dfe6",
      lineColor: "rgba(196, 84, 122, 0.13)",
      marginLine: "rgba(232, 82, 130, 0.24)",
      leatherColor: "#a32450",
      leatherDark: "#661231",
      leatherTextColor: "#fff3f7",
      accentColor: "#5eead4", // Fresh Mint contrast accent
      accentPop: "#0d9488",   // Crisp Teal-Mint on light UI
      inkColor: "#331826",
      deskBg: "radial-gradient(ellipse at 50% 35%, #fff9fb 0%, #f7e9ef 58%, #ebd5df 100%)",
      accentGlow: "rgba(94, 234, 212, 0.25)",
      ribbonColor: "#14b8a6",
      tapeColor: "rgba(94, 234, 212, 0.56)",
    },
    lavenderDaydream: {
      name: "Lavender Crush",
      swatch: "#4d2570",
      primaryColor: "#4d2570",
      paperColor: "#fffdfe",
      paperEdge: "#ebe0f5",
      lineColor: "rgba(126, 86, 170, 0.13)",
      marginLine: "rgba(225, 76, 140, 0.24)",
      leatherColor: "#4d2570",
      leatherDark: "#2d1247",
      leatherTextColor: "#f8ecff",
      accentColor: "#ff7aa8", // Vivid Rose-Pink contrast accent
      accentPop: "#d93878",   // Berry Pink on light UI
      inkColor: "#291838",
      deskBg: "radial-gradient(ellipse at 50% 35%, #fcfaff 0%, #efe6fa 58%, #e2d3f4 100%)",
      accentGlow: "rgba(255, 148, 188, 0.28)",
      ribbonColor: "#e64980",
      tapeColor: "rgba(255, 138, 178, 0.6)",
    },
    peachCafe: {
      name: "Peach Romance",
      swatch: "#87323b",
      primaryColor: "#87323b",
      paperColor: "#fffdfa",
      paperEdge: "#f3e2d8",
      lineColor: "rgba(190, 100, 86, 0.13)",
      marginLine: "rgba(224, 88, 88, 0.24)",
      leatherColor: "#87323b",
      leatherDark: "#521a21",
      leatherTextColor: "#fff2ea",
      accentColor: "#ffbe55", // Golden Honey contrast accent
      accentPop: "#d95b43",   // Warm Coral on light UI
      inkColor: "#361e1a",
      deskBg: "radial-gradient(ellipse at 50% 35%, #fffbf7 0%, #f9eadf 58%, #f0d9c8 100%)",
      accentGlow: "rgba(255, 196, 130, 0.3)",
      ribbonColor: "#e0604c",
      tapeColor: "rgba(255, 188, 102, 0.65)",
    },
  },
  theme: {
    primaryColor: "#8b1e3f",
    paperColor: "#fffdf9",
    leatherColor: "#8b1e3f",
    leatherTextColor: "#fff2f6",
    inkColor: "#331824",
  },
  music: {
    enabled: true,
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    loop: true,
    volume: 0.5
  },
  settings: {
    bookWidth: 400,
    bookWidthMobile: 300,
    aspectRatio: 1.42,
    flipSpeed: 0.72,
  }
};

export default config;
