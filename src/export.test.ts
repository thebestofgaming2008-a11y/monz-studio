// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { cleanProject } from "./project";
import { documentHtml } from "./export";
describe("Safe editable documents and exports", () => {
  it("removes executable components and handlers without deleting normal content", () => {
    const p = cleanProject({
      pages: [
        {
          id: "home",
          component: {
            tagName: "section",
            components: [
              { tagName: "script", content: "alert(1)" },
              {
                type: "text",
                content: '<b>Welcome</b><img src=x onerror="alert(1)">',
                attributes: {
                  onclick: "alert(1)",
                  href: "java\nscript:alert(1)",
                },
                script: "alert(1)",
              },
            ],
          },
        },
      ],
    });
    const text = JSON.stringify(p);
    expect(text).toContain("Welcome");
    expect(text).not.toContain("alert(1)");
    expect(text).not.toContain("onclick");
  });
  it("strips script and iframe injection, escapes metadata, and preserves visual CSS", () => {
    const output = documentHtml(
      {
        id: "home",
        name: "Home",
        html: '<h1>Welcome</h1><script>alert(1)</script><iframe srcdoc="evil"></iframe>',
        css: "h1{color:red}",
      },
      "Title </title><script>evil</script>",
      "Description",
    );
    expect(output).not.toContain("<script>");
    expect(output).not.toContain("<iframe");
    expect(output).toContain("h1{color:red}");
    expect(output).toContain("prefers-reduced-motion");
  });
  it("rewrites internal page links without affecting ordinary anchors", () => {
    const output = documentHtml(
      {
        id: "home",
        name: "Home",
        html: '<a href="#page:about">About</a><a href="#contact">Contact</a>',
        css: "",
      },
      "Home",
      "",
      { about: "/s/website/about" },
      "_top",
    );
    expect(output).toContain('href="/s/website/about"');
    expect(output).toContain('target="_top"');
    expect(output).toContain('href="#contact"');
  });
});
