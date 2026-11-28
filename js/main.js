/* Lettersbyteller — front-end behaviour
   1. Articles archive: category tabs, load more, empty state
   2. Skills page: scroll-animation fallback for browsers without
      CSS scroll-driven animations (Safari, Firefox)
   Cards are rendered server-side by Eleventy; this only filters the DOM,
   so the archive still works with JavaScript disabled.
*/

/* ---------- 1. Articles archive ---------- */
(function () {
  var grid = document.getElementById("grid");
  var chips = document.getElementById("chips");
  if (!grid || !chips) return;

  var PAGE_SIZE = 12;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".lb-card"));
  if (!cards.length) return;

  var featuredWrap = document.getElementById("featured");
  var emptyEl = document.getElementById("empty");
  var moreWrap = document.getElementById("more-wrap");
  var countLabel = document.getElementById("count-label");
  var showAllBtn = document.getElementById("show-all");

  // The newest post appears both as the featured card and as the first grid
  // card. Hide that duplicate while "All" is active.
  var dupe = cards[0];

  var state = { cat: "All", shown: PAGE_SIZE };

  function matches(card) {
    return state.cat === "All" || card.getAttribute("data-cat") === state.cat;
  }

  function render() {
    var isAll = state.cat === "All";
    var pool = cards.filter(function (c) {
      if (isAll && c === dupe) return false;
      return matches(c);
    });

    cards.forEach(function (c) { c.style.display = "none"; });
    pool.slice(0, state.shown).forEach(function (c) { c.style.display = ""; });

    if (featuredWrap) featuredWrap.hidden = !isAll;

    // Count mirrors the design: "All" counts every letter including the
    // featured one; a category counts the letters in it.
    var count = isAll ? cards.length : pool.length;
    if (countLabel) {
      countLabel.textContent =
        count + (count === 1 ? " letter" : " letters") + (isAll ? "" : " in " + state.cat);
    }

    if (emptyEl) emptyEl.hidden = pool.length !== 0;
    if (moreWrap) moreWrap.style.display = pool.length > state.shown ? "" : "none";

    Array.prototype.forEach.call(chips.querySelectorAll("button[data-cat]"), function (b) {
      var active = b.getAttribute("data-cat") === state.cat;
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.style.background = active ? "#FFE066" : "#FFFFFF";
      b.style.fontWeight = active ? "800" : "600";
    });
  }

  chips.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cat]");
    if (!b) return;
    state = { cat: b.getAttribute("data-cat"), shown: PAGE_SIZE };
    render();
  });

  var loadMore = document.getElementById("load-more");
  if (loadMore) {
    loadMore.addEventListener("click", function () {
      state.shown += PAGE_SIZE;
      render();
    });
  }

  if (showAllBtn) {
    showAllBtn.addEventListener("click", function () {
      state = { cat: "All", shown: PAGE_SIZE };
      render();
    });
  }

  render();
})();

/* ---------- 2. Skills page scroll fallback ---------- */
(function () {
  var cards = document.querySelectorAll(".sk-pop-l, .sk-pop-r");
  if (!cards.length) return;
  if (window.CSS && CSS.supports && CSS.supports("animation-timeline: view()")) return;

  Array.prototype.forEach.call(cards, function (c) {
    c.style.animationPlayState = "paused";
  });

  if (!("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(cards, function (c) {
      c.style.animationPlayState = "running";
    });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.style.animationPlayState = "running";
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });

  Array.prototype.forEach.call(cards, function (c) { io.observe(c); });
})();
