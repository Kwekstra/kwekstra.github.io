window.addEventListener("load", async () => {
	let targetDate =
		new URLSearchParams(window.location.search).get("date") ??
		embedData[0][3];

	const hole = document.getElementById("the-embed-hole");

	const nextBtn = document.getElementById("next-btn");
	const prevBtn = document.getElementById("prev-btn");

	function getEmbedDiv(i) {
		const [emb, did, hrf, date] = embedData[i];
		const div = document.createElement("div");
		div.setAttribute("data-index", i);
		div.innerHTML = `<div class="tumblr-post" data-href="https://embed.tumblr.com/embed/post/${emb}" data-did="${did}"  ><a href="https://www.tumblr.com/${hrf}">https://www.tumblr.com/${hrf}</a></div>`;
		return div;
	}

	let nextDate;
	let prevDate;
	function setActiveDate(dateStr) {
		if (dateStr === null) return;
		while (hole.children.length > 0) {
			hole.lastChild.remove();
		}
		const firstPostIndex = embedData.findIndex(
			(data) => data[3] === dateStr
		);
		const lastPostIndex = embedData.findLastIndex(
			(data) => data[3] === dateStr
		);
		if (firstPostIndex === -1) return;
		for (let i = firstPostIndex; i <= lastPostIndex; i++) {
			hole.append(getEmbedDiv(i));
		}

		reloadEmbeds();

		prevDate = firstPostIndex > 0 ? embedData[firstPostIndex - 1][3] : null;
		nextDate =
			lastPostIndex < embedData.length - 1
				? embedData[lastPostIndex + 1][3]
				: null;

		nextBtn.toggleAttribute("disabled", nextDate == null);
		prevBtn.toggleAttribute("disabled", prevDate == null);
		nextBtn.textContent = nextDate ? `Next (${nextDate})` : "Next";
		prevBtn.textContent = prevDate ? `Prev (${prevDate})` : "Prev";

		document.getElementById("num-display").textContent = dateStr;

		document
			.getElementById("switch-mode-link")
			.setAttribute("href", `../?index=${firstPostIndex + 1}`);

		targetDate = dateStr;
		window.scrollTo({ top: 0 });
	}

	function moveToDate(dateStr) {
		if (dateStr === null) return;
		setActiveDate(dateStr);
		history.pushState(
			{ date: dateStr },
			"",
			`?date=${encodeURIComponent(dateStr)}`
		);
	}

	setActiveDate(targetDate);

	window.onpopstate = () => {
		const urlParams = new URLSearchParams(window.location.search);
		const desiredDate = urlParams.get("date") ?? embedData[0][3];
		setActiveDate(desiredDate);
	};

	document.getElementById("next-btn").addEventListener("click", () => {
		moveToDate(nextDate);
	});

	document.getElementById("prev-btn").addEventListener("click", () => {
		moveToDate(prevDate);
	});

	window.addEventListener("keydown", (e) => {
		if (e.key === "ArrowLeft") {
			moveToDate(prevDate);
		} else if (e.key === "ArrowRight") {
			moveToDate(nextDate);
		}
	});
});
