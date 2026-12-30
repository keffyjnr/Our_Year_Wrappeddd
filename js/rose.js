/* The rose drawing is inline SVG in index.html; CSS draws its stem, leaves and petals. */
(() => {
  window.resetRoseAnimation = function resetRoseAnimation() {
    const scene = document.getElementById("rose-scene");
    if (!scene) return;
    scene.classList.remove("growing");
    void scene.offsetWidth;
    scene.classList.add("growing");
  };
})();