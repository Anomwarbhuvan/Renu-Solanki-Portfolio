module.exports = function (eleventyConfig) {
  // Passthrough: keep css, js, admin, and images as-is in the output
  eleventyConfig.addPassthroughCopy({ css: "css" });
  eleventyConfig.addPassthroughCopy({ js: "js" });
  eleventyConfig.addPassthroughCopy({ admin: "admin" });
  eleventyConfig.addPassthroughCopy({ "src/images": "images" });

  // Format dates: 2021-02-14 → "February 14, 2021"
  eleventyConfig.addFilter("dateFormat", function (date) {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
  });

  // Limit an array to N items
  eleventyConfig.addFilter("limit", function (arr, limit) {
    return arr.slice(0, limit);
  });

  // Filter stories by category slug
  eleventyConfig.addFilter("filterByCategory", function (stories, categorySlug) {
    return stories.filter((s) => s.data.category === categorySlug);
  });

  // Get display name for a category slug
  eleventyConfig.addFilter("categoryLabel", function (slug, categories) {
    if (!categories) return slug;
    const cat = categories.find((c) => c.slug === slug);
    return cat ? cat.name : slug;
  });

  // Get display name for a sub-category slug
  eleventyConfig.addFilter("subcategoryLabel", function (slug, categories) {
    if (!categories) return slug;
    for (const cat of categories) {
      const sub = cat.subcategories.find((s) => s.slug === slug);
      if (sub) return sub.name;
    }
    return slug;
  });

  // Prev/next story navigation (stories array should be newest-first)
  eleventyConfig.addFilter("getPrevStory", function (stories, currentUrl) {
    const idx = stories.findIndex((s) => s.url === currentUrl);
    return idx > 0 ? stories[idx - 1] : null;
  });

  eleventyConfig.addFilter("getNextStory", function (stories, currentUrl) {
    const idx = stories.findIndex((s) => s.url === currentUrl);
    return idx < stories.length - 1 ? stories[idx + 1] : null;
  });


  // --- Letterhead redesign helpers -------------------------------------

  // Full category object (name, cover colours) for a slug
  eleventyConfig.addFilter("categoryMeta", function (slug, categories) {
    const fallback = {
      name: slug || "Uncategorised",
      slug: slug || "",
      cover: "#EEE8FF",
      coverColor: "#1E1830",
      tagBg: "#FFFFFF",
    };
    if (!categories || !slug) return fallback;
    return categories.find((c) => c.slug === slug) || fallback;
  });

  // Zero-padded issue number: 7 -> "07"
  eleventyConfig.addFilter("pad2", function (n) {
    return String(n).padStart(2, "0");
  });

  // Only the categories that actually have posts, with counts, in
  // categories.json order. Drives the Articles tab bar.
  eleventyConfig.addFilter("categoriesInUse", function (stories, categories) {
    if (!categories) return [];
    return categories
      .map((c) => ({
        name: c.name,
        slug: c.slug,
        count: (stories || []).filter((s) => s.data.category === c.slug).length,
      }))
      .filter((c) => c.count > 0);
  });

  // Stable issue number for a post: its position in chronological order,
  // so the same post shows the same No. on every page that lists it.
  eleventyConfig.addFilter("issueNo", function (url, stories) {
    const i = (stories || []).findIndex((s) => s.url === url);
    return i === -1 ? 0 : i + 1;
  });

  // --- External links open in a new tab ---------------------------------
  //
  // Applied as an output transform rather than hand-edited into templates, so
  // it also covers links inside post markdown written through the CMS — an
  // editor adding a link in Decap gets this for free.
  //
  // mailto: and tel: are deliberately untouched: handing those to a new tab
  // just leaves a blank one behind.
  const SITE_HOST = "lettersbyteller.netlify.app";

  eleventyConfig.addTransform("externalLinksNewTab", function (content) {
    const out = this.page && this.page.outputPath;
    if (!out || !out.endsWith(".html")) return content;

    return content.replace(
      /<a\s([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/gi,
      (match, before, href, after) => {
        const attrs = before + after;

        // leave anything that already declares a target alone
        if (/\btarget\s*=/i.test(attrs)) return match;

        let host;
        try {
          host = new URL(href).hostname.replace(/^www\./, "");
        } catch (e) {
          return match;
        }
        if (host === SITE_HOST) return match;

        // merge into an existing rel rather than adding a second one
        const relMatch = attrs.match(/\brel="([^"]*)"/i);
        if (relMatch) {
          const tokens = new Set(relMatch[1].split(/\s+/).filter(Boolean));
          tokens.add("noopener");
          tokens.add("noreferrer");
          const merged = Array.from(tokens).join(" ");
          return match
            .replace(/\brel="[^"]*"/i, `rel="${merged}"`)
            .replace(/<a\s/i, '<a target="_blank" ');
        }
        return match.replace(
          /<a\s/i,
          '<a target="_blank" rel="noopener noreferrer" '
        );
      }
    );
  });

  return {
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dir: {
      input: "src",
      output: "_site",
      layouts: "_layouts",
    },
  };
};
