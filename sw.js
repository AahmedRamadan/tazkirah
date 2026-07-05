self.addEventListener("install", (e) => {
  console.log("[Service Worker] Install");
});

self.addEventListener("fetch", (e) => {
  // بيخلي التطبيق يشتغل عادي جداً ويجيب الداتا من النت
});
