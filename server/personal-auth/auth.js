if (window.opener) {
  window.opener.postMessage(
    { type: "koshix-admin-authenticated" },
    window.location.origin
  );
  window.close();
}
