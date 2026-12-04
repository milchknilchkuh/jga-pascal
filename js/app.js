(() => {
  const gridSize = 6;
  const tileCount = gridSize * gridSize;
  const config = window.JGA_CONFIG;
  const keys = { participant: "jga-participant", completed: "jga-completed" };
  const welcomeView = document.querySelector("#welcomeView");
  const dashboardView = document.querySelector("#dashboardView");
  const participantSelect = document.querySelector("#participantSelect");
  const participantForm = document.querySelector("#participantForm");
  const stationList = document.querySelector("#stationList");
  const dialog = document.querySelector("#stationDialog");
  const slidingBoard = document.querySelector("#slidingBoard");
  const completeButton = document.querySelector("#completeButton");
  let puzzleTiles = null;
  let puzzleMoves = 0;
  let selectedStation = 0;
  let completed = readCompleted();
  let secondPuzzleSolved = completed.includes(1);
  let destinationPuzzleSolved = completed.includes(2);
  let surveyorPuzzleSolved = completed.includes(3);
  let willigisPuzzleSolved = completed.includes(4);
  let lastCodeSolved = completed.includes(5);
  let iceRiddleSolved = completed.includes(5);

  function readCompleted() {
    try {
      const stored = JSON.parse(localStorage.getItem(keys.completed) || "[]");
      return Array.isArray(stored) ? stored.filter((id) => Number.isInteger(id) && id >= 0 && id < config.stations.length) : [];
    } catch {
      return [];
    }
  }

  function readParticipant() {
    try {
      const name = localStorage.getItem(keys.participant);
      return config.participants.includes(name) ? name : "";
    } catch {
      return "";
    }
  }

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { showToast("Speichern ist in diesem Browser nicht verfügbar."); }
  }

  function renderStations() {
    stationList.innerHTML = "";
    const participant = readParticipant();
    const firstAvailableIndex = participant === "Intro" ? 0 : 1;
    const lastAvailableIndex = participant === "Intro" ? 0 : config.stations.length - 1;
    const nextIndex = config.stations.findIndex((_, stationIndex) => stationIndex >= firstAvailableIndex && stationIndex <= lastAvailableIndex && !completed.includes(stationIndex));
    const visibleIndexes = config.stations
      .map((_, index) => index)
      .filter((index) => index >= firstAvailableIndex && index <= lastAvailableIndex && (completed.includes(index) || index === nextIndex));

    visibleIndexes.forEach((index) => {
      const station = config.stations[index];
      const isDone = completed.includes(index);
      const item = document.createElement("li");
      item.className = `station-item${isDone ? " is-done" : " is-next"}`;
      const button = document.createElement("button");
      button.className = "station-card";
      button.type = "button";
      button.setAttribute("aria-label", `${isDone ? "Gelöstes Rätsel" : "Dein nächster Schritt"}: ${station.title}`);
      button.innerHTML = `<span class="station-number">${isDone ? "✓" : "✳"}</span><span class="station-copy"><strong></strong><small></small></span><span class="station-status">${isDone ? "GELÖST · ERNEUT ÖFFNEN" : "JETZT WEITER"}</span><span class="station-arrow" aria-hidden="true">${isDone ? "↺" : "→"}</span>`;
      button.querySelector("strong").textContent = station.title;
      button.querySelector("small").textContent = station.subtitle;
      button.addEventListener("click", () => openStation(index));
      item.append(button);
      stationList.append(item);
    });
  }

  function renderAudioClue() {
    const container = document.querySelector("#audioClues");
    const participant = readParticipant();
    const audioPath = config.participantAudio[participant];
    container.replaceChildren();
    if (!audioPath) return;

    const clue = document.createElement("div");
    clue.className = "audio-clue";
    const label = document.createElement("p");
    label.className = "audio-clue-label";
    label.textContent = "Dein Tonhinweis";
    const audio = document.createElement("audio");
    audio.preload = "none";
    audio.volume = 1;
    audio.muted = false;
    const source = document.createElement("source");
    source.src = audioPath;
    source.type = "audio/wav";
    audio.append(source, "Dein Browser kann diese Audiodatei nicht abspielen.");
    const playButton = document.createElement("button");
    playButton.className = "audio-play-button";
    playButton.type = "button";
    playButton.textContent = "Abspielen";
    playButton.setAttribute("aria-label", `Tonhinweis von ${participant} abspielen`);
    playButton.addEventListener("click", () => {
      if (audio.paused) {
        if (audio.ended) audio.currentTime = 0;
        audio.play().catch(() => {
          playButton.textContent = "Erneut versuchen";
          playButton.setAttribute("aria-label", `Tonhinweis von ${participant} erneut versuchen`);
        });
      } else {
        audio.pause();
      }
    });
    audio.addEventListener("play", () => {
      playButton.textContent = "Pause";
      playButton.setAttribute("aria-label", `Tonhinweis von ${participant} pausieren`);
    });
    audio.addEventListener("pause", () => {
      const label = audio.currentTime === 0 ? "Abspielen" : "Weiter abspielen";
      playButton.textContent = label;
      playButton.setAttribute("aria-label", `Tonhinweis von ${participant} ${label.toLocaleLowerCase("de-DE")}`);
    });
    audio.addEventListener("ended", () => {
      playButton.textContent = "Erneut abspielen";
      playButton.setAttribute("aria-label", `Tonhinweis von ${participant} erneut abspielen`);
    });
    const stopButton = document.createElement("button");
    stopButton.className = "audio-stop-button";
    stopButton.type = "button";
    stopButton.textContent = "Stopp";
    stopButton.setAttribute("aria-label", `Tonhinweis von ${participant} stoppen und zurückspulen`);
    stopButton.addEventListener("click", () => {
      audio.pause();
      try { audio.currentTime = 0; } catch { /* The media may not have loaded yet. */ }
      playButton.textContent = "Abspielen";
      playButton.setAttribute("aria-label", `Tonhinweis von ${participant} abspielen`);
    });
    const controls = document.createElement("div");
    controls.className = "audio-controls";
    controls.append(playButton, stopButton);
    clue.append(label, controls, audio);
    container.append(clue);
  }

  function enter(name) {
    if (!config.participants.includes(name)) return;
    save(keys.participant, name);
    document.querySelector("#greetingName").textContent = name;
    const isIntro = name === "Intro";
    document.querySelector("#standardDashboardTitle").hidden = isIntro;
    document.querySelector("#introDashboardTitle").hidden = !isIntro;
    document.querySelector("#standardDashboardCopy").hidden = isIntro;
    document.querySelector("#introDashboardCopy").hidden = !isIntro;
    document.querySelector("#identityName").textContent = name;
    document.querySelector("#identityAvatar").textContent = name.slice(0, 1).toUpperCase();
    welcomeView.hidden = true;
    dashboardView.hidden = false;
    document.querySelector("#identityButton").hidden = false;
    renderStations();
  }

  function openStation(index) {
    selectedStation = index;
    const station = config.stations[index];
    document.querySelector("#dialogKicker").textContent = `STATION ${String(index + 1).padStart(2, "0")}`;
    document.querySelector("#dialogTitle").textContent = station.title;
    document.querySelector("#dialogDescription").textContent = station.description;
    const isDone = completed.includes(index);
    const hasPuzzle = index === 0;
    const hasSecondPuzzle = index === 1;
    const hasDestinationPuzzle = index === 2;
    const hasSurveyorPuzzle = index === 3;
    const hasWilligisPuzzle = index === 4;
    const hasLastRiddle = index === 5;
    document.querySelector("#puzzleStory").hidden = !hasPuzzle;
    document.querySelector("#crewStory").hidden = !hasSecondPuzzle;
    document.querySelector("#crewRiddleStory").hidden = !hasSecondPuzzle;
    document.querySelector("#crewChallenge").hidden = !hasSecondPuzzle;
    document.querySelector("#secondPuzzleAfter").hidden = !hasSecondPuzzle || !secondPuzzleSolved;
    document.querySelector("#destinationChallenge").hidden = !hasDestinationPuzzle;
    document.querySelector("#surveyorChallenge").hidden = !hasSurveyorPuzzle;
    document.querySelector("#willigisChallenge").hidden = !hasWilligisPuzzle;
    document.querySelector("#lastRiddle").hidden = !hasLastRiddle;
    document.querySelector("#slidingPuzzle").hidden = !hasPuzzle;
    document.querySelector("#genericPuzzle").hidden = hasPuzzle || hasSecondPuzzle || hasDestinationPuzzle || hasSurveyorPuzzle || hasWilligisPuzzle || hasLastRiddle;
    document.querySelector("#puzzleAfter").hidden = true;
    dialog.classList.toggle("puzzle-open", hasPuzzle);
    dialog.classList.toggle("surveyor-open", hasSurveyorPuzzle);
    dialog.classList.toggle("willigis-open", hasWilligisPuzzle);
    dialog.classList.toggle("last-riddle-open", hasLastRiddle);
    if (hasSecondPuzzle) {
      const pair = config.participantLetters[readParticipant()] || "--";
      const letterDisplay = document.querySelector("#participantLetters");
      letterDisplay.replaceChildren(...Array.from(pair, (letter, index) => {
        const tile = document.createElement("span");
        tile.className = `letter-tile letter-tile-${index + 1}`;
        tile.textContent = letter;
        return tile;
      }));
      letterDisplay.setAttribute("aria-label", `Deine persönlichen Buchstaben: ${Array.from(pair).join(" und ")}`);
      document.querySelector("#answerInput").value = "";
      document.querySelector("#answerFeedback").textContent = completed.includes(1) ? "Richtig! Zusammen ergeben eure Buchstaben „Kühlschrank“." : "";
      document.querySelector("#answerFeedback").classList.remove("is-error");
    }
    if (hasDestinationPuzzle) {
      document.querySelector("#destinationInput").value = "";
      document.querySelector("#destinationFeedback").textContent = destinationPuzzleSolved ? "Richtig! Auf zum Fastnachtsbrunnen." : "";
      document.querySelector("#destinationFeedback").classList.remove("is-error");
    }
    if (hasSurveyorPuzzle) {
      document.querySelector("#surveyorInput").value = "";
      document.querySelector("#surveyorFeedback").textContent = surveyorPuzzleSolved ? "Richtig! Bestätigt die Lösung, um das nächste Rätsel freizuschalten." : "";
      document.querySelector("#surveyorFeedback").classList.remove("is-error");
    }
    if (hasWilligisPuzzle) {
      document.querySelector("#willigisInput").value = "";
      document.querySelector("#willigisFeedback").textContent = willigisPuzzleSolved ? "Richtig! Haltet auf dem gesuchten Platz die Augen offen." : "";
      document.querySelector("#willigisFeedback").classList.remove("is-error");
    }
    if (hasLastRiddle) {
      renderAudioClue();
      document.querySelector("#nikolaiInstructions").hidden = readParticipant() !== "Nikolai";
      document.querySelector("#lastCodeInput").value = "";
      document.querySelector("#iceInput").value = "";
      document.querySelector("#lastCodeFeedback").textContent = lastCodeSolved ? "Richtig! Die Reihenfolge stimmt." : "";
      document.querySelector("#iceFeedback").textContent = iceRiddleSolved ? "Richtig!" : "";
      document.querySelector("#lastCodeFeedback").classList.remove("is-error");
      document.querySelector("#iceFeedback").classList.remove("is-error");
      document.querySelector("#miniRiddle").hidden = !lastCodeSolved;
      document.querySelector("#lastOutro").hidden = !iceRiddleSolved;
    }
    if (hasPuzzle && isDone) {
      puzzleTiles = Array.from({ length: tileCount }, (_, tile) => tile);
      renderPuzzleBoard();
    } else if (hasPuzzle && puzzleTiles === null) {
      shufflePuzzle();
    }
    updatePuzzleUi();
    completeButton.disabled = isDone || (hasPuzzle && !isPuzzleSolved()) || (hasSecondPuzzle && !secondPuzzleSolved) || (hasDestinationPuzzle && !destinationPuzzleSolved) || (hasSurveyorPuzzle && !surveyorPuzzleSolved) || (hasWilligisPuzzle && !willigisPuzzleSolved) || (hasLastRiddle && !iceRiddleSolved);
    completeButton.textContent = isDone ? "Schon abgehakt ✓" : hasLastRiddle ? "JGA abschließen →" : hasPuzzle ? "Rätsel abschließen →" : "Stopp abhaken →";
    dialog.showModal();
  }

  function getNeighborIndices(index) {
    const row = Math.floor(index / gridSize);
    const column = index % gridSize;
    const neighbors = [];
    if (row > 0) neighbors.push(index - gridSize);
    if (row < gridSize - 1) neighbors.push(index + gridSize);
    if (column > 0) neighbors.push(index - 1);
    if (column < gridSize - 1) neighbors.push(index + 1);
    return neighbors;
  }

  function shufflePuzzle() {
    puzzleTiles = Array.from({ length: tileCount }, (_, index) => index);
    puzzleMoves = 0;
    let emptyIndex = 0;
    let previousIndex = -1;
    for (let move = 0; move < 1800; move += 1) {
      const options = getNeighborIndices(emptyIndex).filter((index) => index !== previousIndex);
      const nextIndex = options[Math.floor(Math.random() * options.length)];
      puzzleTiles[emptyIndex] = puzzleTiles[nextIndex];
      puzzleTiles[nextIndex] = 0;
      previousIndex = emptyIndex;
      emptyIndex = nextIndex;
    }
    renderPuzzleBoard();
    updatePuzzleUi();
  }

  function isPuzzleSolved() {
    return puzzleTiles !== null && puzzleTiles.every((tile, index) => tile === index);
  }

  function movePuzzleTile(index) {
    const emptyIndex = puzzleTiles.indexOf(0);
    if (!getNeighborIndices(emptyIndex).includes(index)) return;
    [puzzleTiles[emptyIndex], puzzleTiles[index]] = [puzzleTiles[index], puzzleTiles[emptyIndex]];
    puzzleMoves += 1;
    renderPuzzleBoard();
    updatePuzzleUi();
  }

  function renderPuzzleBoard() {
    slidingBoard.replaceChildren();
    puzzleTiles.forEach((tile, index) => {
      if (tile === 0) {
        const emptyTile = document.createElement("span");
        emptyTile.className = "puzzle-empty";
        emptyTile.setAttribute("aria-label", "Freies Feld");
        slidingBoard.append(emptyTile);
        return;
      }
      const button = document.createElement("button");
      const tileRow = Math.floor(tile / gridSize);
      const tileColumn = tile % gridSize;
      button.type = "button";
      button.className = "puzzle-tile";
      button.setAttribute("aria-label", `Bildfeld ${tile} in Zeile ${Math.floor(index / gridSize) + 1}, Spalte ${index % gridSize + 1}`);
      button.style.backgroundPosition = `${tileColumn / (gridSize - 1) * 100}% ${tileRow / (gridSize - 1) * 100}%`;
      button.addEventListener("click", () => movePuzzleTile(index));
      slidingBoard.append(button);
    });
  }

  function updatePuzzleUi() {
    if (puzzleTiles === null) return;
    const solved = isPuzzleSolved();
    document.querySelector("#moveCount").textContent = `${puzzleMoves} ${puzzleMoves === 1 ? "Zug" : "Züge"}`;
    document.querySelector("#puzzleFeedback").textContent = solved ? "Bild zusammengesetzt – stark gemacht, Crew!" : "";
    document.querySelector("#puzzleAfter").hidden = selectedStation !== 0 || !solved;
    if (selectedStation === 0) {
      completeButton.disabled = completed.includes(0) || !solved;
      completeButton.textContent = completed.includes(0) ? "Schon abgehakt ✓" : "Rätsel abschließen →";
    }
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  config.participants.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    participantSelect.append(option);
  });
  participantForm.addEventListener("submit", (event) => {
    event.preventDefault();
    enter(participantSelect.value);
  });
  document.querySelector("#identityButton").addEventListener("click", () => {
    dashboardView.hidden = true;
    welcomeView.hidden = false;
    document.querySelector("#identityButton").hidden = true;
    participantSelect.focus();
  });
  document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    document.querySelectorAll("#audioClues audio").forEach((audio) => audio.pause());
  });
  document.querySelector("#shuffleButton").addEventListener("click", shufflePuzzle);
  document.querySelector("#answerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#answerInput").value.trim().toLocaleLowerCase("de-DE").replace(/ü/g, "ue").replace(/\s+/g, "");
    const feedback = document.querySelector("#answerFeedback");
    if (answer !== "kuehlschrank") {
      feedback.textContent = "Das passt noch nicht.";
      feedback.classList.add("is-error");
      return;
    }
    secondPuzzleSolved = true;
    feedback.textContent = "Richtig! Zusammen ergeben eure Buchstaben „Kühlschrank“.";
    feedback.classList.remove("is-error");
    document.querySelector("#secondPuzzleAfter").hidden = false;
    completeButton.disabled = false;
    completeButton.textContent = "Stopp abhaken →";
  });
  document.querySelector("#destinationForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#destinationInput").value.trim().toLocaleLowerCase("de-DE").replace(/[\s-]+/g, "");
    const feedback = document.querySelector("#destinationFeedback");
    if (answer !== "fastnachtsbrunnen") {
      feedback.textContent = "Das passt noch nicht.";
      feedback.classList.add("is-error");
      return;
    }
    destinationPuzzleSolved = true;
    feedback.textContent = "Richtig! Auf zum Fastnachtsbrunnen.";
    feedback.classList.remove("is-error");
    completeButton.disabled = false;
    completeButton.textContent = "Stopp abhaken →";
  });
  document.querySelector("#surveyorForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#surveyorInput").value.trim().toLocaleLowerCase("de-DE").replace(/[\s-]+/g, "");
    const feedback = document.querySelector("#surveyorFeedback");
    if (!["schule", "willigis", "gymnasium"].includes(answer)) {
      feedback.textContent = "Das passt noch nicht.";
      feedback.classList.add("is-error");
      return;
    }
    surveyorPuzzleSolved = true;
    feedback.textContent = "Richtig! Bestätigt die Lösung, um das nächste Rätsel freizuschalten.";
    feedback.classList.remove("is-error");
    completeButton.disabled = false;
    completeButton.textContent = "Stopp abhaken →";
  });
  document.querySelector("#willigisForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#willigisInput").value.trim().toLocaleLowerCase("de-DE").replace(/[\s-]+/g, "");
    const feedback = document.querySelector("#willigisFeedback");
    if (!["marktplatz", "markt", "domplatz"].includes(answer)) {
      feedback.textContent = "Das passt noch nicht.";
      feedback.classList.add("is-error");
      return;
    }
    willigisPuzzleSolved = true;
    feedback.textContent = "Richtig! Haltet auf dem gesuchten Platz die Augen offen.";
    feedback.classList.remove("is-error");
    completeButton.disabled = false;
    completeButton.textContent = "Stopp abhaken →";
  });
  document.querySelector("#lastCodeForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#lastCodeInput").value.trim().toLocaleUpperCase("de-DE").replace(/\s+/g, "");
    const feedback = document.querySelector("#lastCodeFeedback");
    if (!["DABC", "4123"].includes(answer)) {
      feedback.textContent = "Das passt noch nicht.";
      feedback.classList.add("is-error");
      return;
    }
    lastCodeSolved = true;
    feedback.textContent = "Richtig! Die Reihenfolge stimmt.";
    feedback.classList.remove("is-error");
    document.querySelector("#miniRiddle").hidden = false;
  });
  document.querySelector("#iceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#iceInput").value.trim().toLocaleLowerCase("de-DE").replace(/\s+/g, "");
    const feedback = document.querySelector("#iceFeedback");
    if (answer !== "eisgrub") {
      feedback.textContent = "Das passt noch nicht.";
      feedback.classList.add("is-error");
      return;
    }
    iceRiddleSolved = true;
    feedback.textContent = "Richtig!";
    feedback.classList.remove("is-error");
    document.querySelector("#lastOutro").hidden = false;
    completeButton.disabled = false;
    completeButton.textContent = "JGA abschließen →";
  });
  document.querySelector("#completeButton").addEventListener("click", () => {
    if (selectedStation === 0 && !isPuzzleSolved()) return;
    if (selectedStation === 1 && !secondPuzzleSolved) return;
    if (selectedStation === 2 && !destinationPuzzleSolved) return;
    if (selectedStation === 3 && !surveyorPuzzleSolved) return;
    if (selectedStation === 4 && !willigisPuzzleSolved) return;
    if (selectedStation === 5 && !iceRiddleSolved) return;
    if (!completed.includes(selectedStation)) completed.push(selectedStation);
    save(keys.completed, JSON.stringify(completed));
    renderStations();
    dialog.close();
    showToast("Stopp abgehakt. Weiter geht’s, Crew!");
  });
  document.querySelector("#resetButton").addEventListener("click", () => {
    completed = [];
    puzzleTiles = null;
    puzzleMoves = 0;
    secondPuzzleSolved = false;
    destinationPuzzleSolved = false;
    surveyorPuzzleSolved = false;
    willigisPuzzleSolved = false;
    lastCodeSolved = false;
    iceRiddleSolved = false;
    save(keys.completed, "[]");
    renderStations();
    showToast("Euer Fortschritt wurde zurückgesetzt.");
  });

  window.solve = (stationNumber) => {
    const stationIndex = Number(stationNumber) - 1;
    if (!Number.isInteger(stationIndex) || stationIndex < 0 || stationIndex >= config.stations.length) {
      console.warn(`Unbekannte Station. Gültig sind 1 bis ${config.stations.length}.`);
      return;
    }
    if (stationIndex === 0) {
      puzzleTiles = Array.from({ length: tileCount }, (_, tile) => tile);
      renderPuzzleBoard();
      updatePuzzleUi();
    }
    if (stationIndex === 1) {
      secondPuzzleSolved = true;
      document.querySelector("#answerFeedback").textContent = "Richtig! Zusammen ergeben eure Buchstaben „Kühlschrank“.";
      document.querySelector("#answerFeedback").classList.remove("is-error");
      document.querySelector("#secondPuzzleAfter").hidden = false;
    }
    if (stationIndex === 2) {
      destinationPuzzleSolved = true;
      document.querySelector("#destinationFeedback").textContent = "Richtig! Auf zum Fastnachtsbrunnen.";
      document.querySelector("#destinationFeedback").classList.remove("is-error");
    }
    if (stationIndex === 3) {
      surveyorPuzzleSolved = true;
      document.querySelector("#surveyorFeedback").textContent = "Richtig! Bestätigt die Lösung, um das nächste Rätsel freizuschalten.";
      document.querySelector("#surveyorFeedback").classList.remove("is-error");
    }
    if (stationIndex === 4) {
      willigisPuzzleSolved = true;
      document.querySelector("#willigisFeedback").textContent = "Richtig! Haltet auf dem gesuchten Platz die Augen offen.";
      document.querySelector("#willigisFeedback").classList.remove("is-error");
    }
    if (stationIndex === 5) {
      lastCodeSolved = true;
      iceRiddleSolved = true;
      document.querySelector("#lastCodeFeedback").textContent = "Richtig! Die Reihenfolge stimmt.";
      document.querySelector("#iceFeedback").textContent = "Richtig!";
      document.querySelector("#miniRiddle").hidden = false;
      document.querySelector("#lastOutro").hidden = false;
    }
    if (!completed.includes(stationIndex)) completed.push(stationIndex);
    save(keys.completed, JSON.stringify(completed));
    renderStations();
    if (selectedStation === stationIndex && dialog.open) {
      completeButton.disabled = true;
      completeButton.textContent = "Schon abgehakt ✓";
    }
    showToast(`Rätsel ${stationNumber} per Konsole gelöst.`);
    console.info(`Station ${stationNumber} als abgeschlossen markiert.`);
  };

  const participant = readParticipant();
  if (participant) enter(participant);
})();
