const slideshow = document.querySelector("#slideshow");
const slides = [...document.querySelectorAll(".slide")];
const nav = document.querySelector(".slide-nav");
const restart = document.querySelector("[data-restart]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let currentIndex = 0;
let wheelLocked = false;
let wheelRelease;

slides.forEach((slide, index) => {
	const button = document.createElement("button");
	button.type = "button";
	button.setAttribute("aria-label", `Aller à la diapositive ${index + 1}`);
	button.addEventListener("click", () => goToSlide(index));
	nav.append(button);
});

const navButtons = [...nav.querySelectorAll("button")];

function setActiveSlide(index) {
	currentIndex = index;
	slides.forEach((slide, slideIndex) => {
		const isActive = slideIndex === index;
		slide.classList.toggle("is-active", isActive);

		if (!isActive) {
			slide.querySelectorAll("video").forEach((video) => video.pause());
		}
	});
	navButtons.forEach((button, buttonIndex) => {
		if (buttonIndex === index) {
			button.setAttribute("aria-current", "true");
		} else {
			button.removeAttribute("aria-current");
		}
	});
}

function goToSlide(index) {
	const safeIndex = Math.max(0, Math.min(slides.length - 1, index));
	slides[safeIndex].scrollIntoView({
		behavior: reduceMotion ? "auto" : "smooth",
		block: "start",
	});
	setActiveSlide(safeIndex);
}

function handleWheel(event) {
	if (Math.abs(event.deltaY) < Math.abs(event.deltaX) || Math.abs(event.deltaY) < 8) return;
	event.preventDefault();

	if (wheelLocked) return;
	wheelLocked = true;
	goToSlide(currentIndex + (event.deltaY > 0 ? 1 : -1));

	window.clearTimeout(wheelRelease);
	wheelRelease = window.setTimeout(
		() => {
			wheelLocked = false;
		},
		reduceMotion ? 250 : 850,
	);
}

function handleKey(event) {
	if (event.target instanceof Element && event.target.closest("a, button, video, input, textarea, select, [contenteditable]")) return;

	const nextKeys = ["ArrowDown", "ArrowRight", "PageDown", " "];
	const previousKeys = ["ArrowUp", "ArrowLeft", "PageUp"];

	if (nextKeys.includes(event.key)) {
		event.preventDefault();
		goToSlide(currentIndex + 1);
	} else if (previousKeys.includes(event.key)) {
		event.preventDefault();
		goToSlide(currentIndex - 1);
	} else if (event.key === "Home") {
		event.preventDefault();
		goToSlide(0);
	} else if (event.key === "End") {
		event.preventDefault();
		goToSlide(slides.length - 1);
	}
}

const observer = new IntersectionObserver(
	(entries) => {
		const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

		if (visible) setActiveSlide(Number(visible.target.dataset.slide));
	},
	{ root: slideshow, threshold: [0.55, 0.75] },
);

slides.forEach((slide) => observer.observe(slide));
slideshow.addEventListener("wheel", handleWheel, { passive: false });
window.addEventListener("keydown", handleKey);
restart.addEventListener("click", () => goToSlide(0));

setActiveSlide(0);
