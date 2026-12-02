window.preloaderPromise = runPreloader();
window.preloaderPromise.then(() => {
  document.querySelector(".site-logo").classList.add("is-visible");
  const healingSite = document.querySelector(".healing-site");
  healingSite.inert = false;
  healingSite.removeAttribute("aria-hidden");
  healingSite.classList.add("is-visible");
});
