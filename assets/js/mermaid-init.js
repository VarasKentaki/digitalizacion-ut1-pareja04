document.addEventListener("DOMContentLoaded", function () {
  var blocks = document.querySelectorAll("pre > code.language-mermaid");

  blocks.forEach(function (block) {
    var diagram = document.createElement("div");
    diagram.className = "mermaid";
    diagram.textContent = block.textContent;
    block.parentElement.replaceWith(diagram);
  });

  if (window.mermaid) {
    window.mermaid.initialize({ startOnLoad: false });
    window.mermaid.run({ querySelector: ".mermaid" });
  }
});
