window.addEventListener("load", async () => {
	let activeIndex =
		(new URLSearchParams(window.location.search).get("index") ?? 1) - 1;

	const nextBtn = document.getElementById("next-btn");
	const prevBtn = document.getElementById("prev-btn");

	const hole = document.getElementById("the-embed-hole");

	function getEmbedHTML(i) {
		const [emb, did, hrf, date] = embedData[i];
		return `<div class="tumblr-post" data-href="https://embed.tumblr.com/embed/post/${emb}" data-did="${did}"  ><a href="https://www.tumblr.com/${hrf}">https://www.tumblr.com/${hrf}</a></div>`;
	}
	function ensureIsLoaded(i) {
		const loadedDiv = document.querySelector(
			`#the-embed-hole > [data-index="${i}"]`
		);

		if (!loadedDiv) {
			const newDiv = document.createElement("div");
			newDiv.setAttribute("data-index", i);
			newDiv.style.display = "none";
			newDiv.innerHTML = getEmbedHTML(i);
			hole.appendChild(newDiv);
			reloadEmbeds();
			return newDiv;
		}
		return loadedDiv;
	}

	function setLoadedEmbeds(allowedIndexes, visibleIndex) {
		const allLoaded = document.querySelectorAll("#the-embed-hole > div");

		for (let i = allLoaded.length - 1; i >= 0; i--) {
			const post = allLoaded[i];
			if (!allowedIndexes.includes(+post.getAttribute("data-index"))) {
				post.remove();
			}
		}
		for (let ind of allowedIndexes) {
			const el = ensureIsLoaded(ind);
			if (ind === visibleIndex) {
				el.style.display = "block";
			} else {
				el.style.display = "none";
			}
		}
	}

	function setActiveIndex(i) {
		i = Math.min(Math.max(i, 0), embedData.length - 1);

		const toLoad = [i - 1, i, i + 1].filter(
			(v) => v >= 0 && v < embedData.length
		);
		setLoadedEmbeds(toLoad, i);
		document.getElementById("num-display").textContent =
			`${i + 1}: ${embedData[i][3]}`;
		activeIndex = i;

		nextBtn.toggleAttribute("disabled", i >= embedData.length - 1);
		prevBtn.toggleAttribute("disabled", i <= 0);

		nextBtn.textContent =
			i < embedData.length - 1
				? `Next (${i + 2}: ${embedData[i + 1][3]})`
				: `Next`;
		prevBtn.textContent =
			i > 0 ? `Prev (${i}: ${embedData[i - 1][3]})` : `Prev`;

		document
			.getElementById("switch-mode-link")
			.setAttribute(
				"href",
				`./ByDay/?date=${encodeURIComponent(embedData[i][3])}`
			);
		window.scrollTo({ top: 0 });
	}

	function moveToIndex(i) {
		setActiveIndex(i);
		history.pushState({ pageIndex: i + 1 }, "", `?index=${i + 1}`);
	}

	moveToIndex(activeIndex);

	window.onpopstate = () => {
		const urlParams = new URLSearchParams(window.location.search);
		const desiredPage = (urlParams.get("index") ?? 1) - 1;
		setActiveIndex(desiredPage);
	};

	document.getElementById("next-btn").addEventListener("click", () => {
		moveToIndex(activeIndex + 1);
	});

	document.getElementById("prev-btn").addEventListener("click", () => {
		moveToIndex(activeIndex - 1);
	});

	window.addEventListener("keydown", (e) => {
		if (e.key === "ArrowLeft") {
			moveToIndex(activeIndex - 1);
		} else if (e.key === "ArrowRight") {
			moveToIndex(activeIndex + 1);
		}
	});
});
