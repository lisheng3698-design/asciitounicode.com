(function () {
  "use strict";

  // Each banner gets its own window.atOptions so different sizes cannot clash.
  // Mount on page load, including below-the-fold placements, without a click.
  function mountBanner(slot) {
    if (slot.dataset.loaded || !slot.getClientRects().length) return;
    var width = Number(slot.dataset.width);
    var height = Number(slot.dataset.height);
    if (slot.clientWidth < width) return;

    var frame = document.createElement("iframe");
    frame.title = "Advertisement " + width + " × " + height;
    frame.width = width;
    frame.height = height;
    frame.setAttribute("scrolling", "no");
    frame.setAttribute("frameborder", "0");
    frame.loading = "eager";
    var options = {
      key: slot.dataset.key,
      format: "iframe",
      height: height,
      width: width,
      params: {}
    };
    frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<style>html,body{margin:0;padding:0;overflow:hidden}</style></head><body>' +
      '<script>window.atOptions=' + JSON.stringify(options) + ';<\/script>' +
      '<script data-cfasync="false" src="https://bauval.org/22/' + options.key + '"><\/script>' +
      '</body></html>';
    slot.dataset.loaded = "true";
    slot.appendChild(frame);
  }

  var slots = document.querySelectorAll("[data-adsterra-banner]");
  slots.forEach(mountBanner);
  // Load newly eligible sizes after rotation/resizing, only once per placement.
  if (typeof ResizeObserver === "function") {
    var observer = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) { mountBanner(entry.target); });
    });
    slots.forEach(function (slot) { observer.observe(slot); });
  } else {
    window.addEventListener("resize", function () { slots.forEach(mountBanner); });
  }
})();
