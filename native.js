/* Native features for the ELK phone app (App Store / Google Play).
   Does nothing in a normal browser. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins || {};
  var platform = C.getPlatform ? C.getPlatform() : "";
  var LOCK_AFTER_MS = 60 * 1000;
  var lastUnlock = 0, busy = false;

  function store(k, v) { try { localStorage.setItem("elknative-" + k, JSON.stringify(v)); } catch (e) {} }
  function read(k, d) { try { var v = localStorage.getItem("elknative-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }

  // Face ID / fingerprint lock (on by default; can be turned off in Settings)
  var css = document.createElement("style");
  css.textContent = "#elk-lock{position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;font-family:-apple-system,system-ui,sans-serif;text-align:center}" +
    "#elk-lock img{width:120px;height:120px;border-radius:24px}#elk-lock b{margin-top:18px;font-size:20px;letter-spacing:.18em}" +
    "#elk-lock button{margin-top:28px;background:#c9a24a;color:#000;border:0;border-radius:12px;padding:13px 30px;font-size:16px;font-weight:600}";
  document.head.appendChild(css);
  var lock = document.createElement("div");
  lock.id = "elk-lock";
  lock.innerHTML = '<img src="/icon-512.png" alt=""><b>ELK</b><button type="button">Unlock</button>';
  function mount() { if (!lock.isConnected) document.body.appendChild(lock); }
  lock.querySelector("button").addEventListener("click", function () { unlock(); });

  function lockEnabled() { return read("lock", true) !== false; }
  function show() { mount(); lock.style.display = "flex"; }
  function hide() { lock.style.display = "none"; }

  function unlock() {
    var B = P.BiometricAuthNative;
    if (!B || !lockEnabled()) { hide(); lastUnlock = Date.now(); return; }
    if (busy) return; busy = true;
    B.checkBiometry().then(function (info) {
      if (!info || (!info.isAvailable && !info.deviceIsSecure)) { hide(); lastUnlock = Date.now(); busy = false; return; }
      return B.internalAuthenticate({
        reason: "Unlock ELK", cancelTitle: "Cancel", allowDeviceCredential: true,
        iosFallbackTitle: "Use passcode", androidTitle: "Unlock ELK", androidSubtitle: "Use your fingerprint or face"
      }).then(function () { hide(); lastUnlock = Date.now(); busy = false; afterUnlock(); });
    }).catch(function () { busy = false; show(); });
  }

  function onResume() {
    if (!lockEnabled()) return;
    if (Date.now() - lastUnlock > LOCK_AFTER_MS) { show(); unlock(); }
  }

  // Push alerts (deal finds, replies, approvals). Token is kept on this device;
  // the ELK job uses it once push is switched on.
  var pushDone = false;
  function afterUnlock() {
    if (pushDone) return; pushDone = true;
    var N = P.PushNotifications;
    if (!N || (platform === "android" && !read("android-push", false))) return;
    try {
      N.addListener("registration", function (t) { store("push-token", { value: t.value, platform: platform, at: new Date().toISOString() }); });
      N.addListener("pushNotificationActionPerformed", function (a) {
        var url = a && a.notification && a.notification.data && a.notification.data.url;
        if (url && /^\/(hq|day|portal)?/.test(url)) location.href = url;
      });
      N.checkPermissions().then(function (p) {
        if (p.receive === "granted") return N.register();
        if (p.receive === "prompt" || p.receive === "prompt-with-rationale")
          return N.requestPermissions().then(function (r) { if (r.receive === "granted") return N.register(); });
      }).catch(function () {});
    } catch (e) {}
  }

  // Status bar and app life cycle
  try { P.StatusBar && P.StatusBar.setStyle({ style: "DARK" }); } catch (e) {}
  try {
    P.App && P.App.addListener("appStateChange", function (s) { if (s.isActive) onResume(); else lastUnlock = lastUnlock && Date.now() - LOCK_AFTER_MS + 1000; });
    P.App && P.App.addListener("backButton", function (e) { if (e.canGoBack) history.back(); else P.App.minimizeApp && P.App.minimizeApp(); });
  } catch (e) {}

  // Small helpers the app pages can call
  window.ELKNative = {
    platform: platform,
    share: function (title, text, url) { return P.Share ? P.Share.share({ title: title, text: text, url: url }) : Promise.reject(); },
    tap: function () { try { P.Haptics && P.Haptics.impact({ style: "LIGHT" }); } catch (e) {} },
    setLock: function (on) { store("lock", !!on); if (!on) hide(); },
    lockOn: lockEnabled
  };

  function start() { show(); unlock(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
