/* Shared trailer dialog.
   Any button (or link) with data-trailer-src opens it. Optional:
   data-trailer-title, data-trailer-poster.
   The video has no src until a control is used, so the file stays unfetched. */
(function () {
  var dialog = document.getElementById("trailer-dialog");
  var video = document.getElementById("trailer-video");
  var titleEl = document.getElementById("trailer-dialog-title");
  if (!dialog || !video || !titleEl || typeof dialog.showModal !== "function") return;

  var lastTrigger = null;

  function pauseVideo() {
    video.pause();
  }

  function openFrom(trigger) {
    var src = trigger.getAttribute("data-trailer-src");
    if (!src) return;

    var title = trigger.getAttribute("data-trailer-title") || "Trailer";
    var poster = trigger.getAttribute("data-trailer-poster");
    titleEl.textContent = title;
    video.setAttribute("aria-label", title + " trailer");
    if (poster) video.setAttribute("poster", poster);

    if (video.getAttribute("src") !== src) {
      video.setAttribute("src", src);
    } else {
      try {
        video.currentTime = 0;
      } catch (err) {
        /* Metadata may not be ready yet; playback still starts at 0. */
      }
    }

    lastTrigger = trigger;
    document.body.classList.add("trailer-open");
    if (!dialog.open) dialog.showModal();

    var pending = video.play();
    if (pending && typeof pending.catch === "function") {
      pending.catch(function () {
        /* Controls stay available if autoplay is blocked. */
      });
    }
  }

  function closeDialog() {
    pauseVideo();
    if (dialog.open) dialog.close();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-trailer-src]");
    if (!trigger) return;
    if (trigger.tagName === "A") event.preventDefault();
    openFrom(trigger);
  });

  dialog.addEventListener("cancel", pauseVideo);

  dialog.addEventListener("close", function () {
    pauseVideo();
    document.body.classList.remove("trailer-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      closeDialog();
      return;
    }
    var rect = dialog.getBoundingClientRect();
    var outside = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeDialog();
  });

  var closeButton = dialog.querySelector("[data-trailer-close]");
  if (closeButton) closeButton.addEventListener("click", closeDialog);
})();
